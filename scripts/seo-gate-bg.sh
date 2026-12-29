#!/usr/bin/env bash
# Manual background runner for the full release SEO gate (`pnpm seo:gate`):
# builds the docs export, audits indexable URLs and measures CWV from a dedicated
# git worktree, with a single-instance flock, low priority and full log capture.
# Manual only: never called by verify tiers or a timer.
set -u

usage() {
  cat <<'EOF'
Usage: scripts/seo-gate-bg.sh [options]

Run the full SEO gate (`pnpm seo:gate`: docs build, URL audit, CWV) in the
background from a dedicated git worktree. Manual only: no timer, and never
part of verify:edit/fast/pr/release.

Options:
  --ref <ref>             Git ref to check out in the gate worktree (default: HEAD)
  --validator-ssh <host>  SSH host for JSON-LD validation (or env SEO_VALIDATOR_SSH)
  --dry-run               Print the resolved plan without creating or running anything
  --foreground            Run synchronously for debugging (output is still logged)
  -h, --help              Show this help

Environment:
  SEO_VALIDATOR_SSH       Default for --validator-ssh (no host is hardcoded)
  SEO_GATE_BG_CACHE       Cache root (default: ${XDG_CACHE_HOME:-$HOME/.cache}/bdesign-seo-gate)

Paths:
  <cache>/worktree        Dedicated git worktree; node_modules and .seo-audit persist
  <cache>/lock            flock single-instance lock (holds PID and log path while running)
  <cache>/logs/           Full stdout/stderr (<timestamp>-<ref>.log, latest.log symlink)
  Artifacts:              <cache>/worktree/apps/docs/.seo-audit/<runId>/

Examples:
  SEO_VALIDATOR_SSH=seoul-derp pnpm seo:gate:bg
  pnpm seo:gate:bg --ref origin/main --validator-ssh seoul-derp
  pnpm seo:gate:bg --dry-run --validator-ssh seoul-derp
EOF
}

die() {
  printf 'seo-gate-bg: %s\n' "$*" >&2
  exit 1
}

usage_error() {
  printf 'seo-gate-bg: %s\n\n' "$*" >&2
  usage >&2
  exit 2
}

log() {
  printf '[%s] seo-gate-bg: %s\n' "$(date -u +%H:%M:%SZ)" "$*"
}

WORKER=0
REPO_ROOT=""
REF="HEAD"
COMMIT=""
VALIDATOR=""
WORKTREE_DIR=""
LOG_FILE=""
LOCK_FILE=""
DRY_RUN=0
FOREGROUND=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    -h | --help)
      usage
      exit 0
      ;;
    --)
      # pnpm 12 forwards a literal `--` separator to the script.
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --foreground)
      FOREGROUND=1
      shift
      ;;
    --worker)
      WORKER=1
      shift
      ;;
    --ref)
      [ "$#" -ge 2 ] && [ -n "$2" ] || usage_error "missing value for --ref"
      REF=$2
      shift 2
      ;;
    --ref=*)
      REF=${1#*=}
      [ -n "$REF" ] || usage_error "missing value for --ref"
      shift
      ;;
    --validator-ssh)
      [ "$#" -ge 2 ] && [ -n "$2" ] || usage_error "missing value for --validator-ssh"
      VALIDATOR=$2
      shift 2
      ;;
    --validator-ssh=*)
      VALIDATOR=${1#*=}
      [ -n "$VALIDATOR" ] || usage_error "missing value for --validator-ssh"
      shift
      ;;
    --repo)
      [ "$#" -ge 2 ] && [ -n "$2" ] || usage_error "missing value for --repo"
      REPO_ROOT=$2
      shift 2
      ;;
    --commit)
      [ "$#" -ge 2 ] && [ -n "$2" ] || usage_error "missing value for --commit"
      COMMIT=$2
      shift 2
      ;;
    --worktree)
      [ "$#" -ge 2 ] && [ -n "$2" ] || usage_error "missing value for --worktree"
      WORKTREE_DIR=$2
      shift 2
      ;;
    --log)
      [ "$#" -ge 2 ] && [ -n "$2" ] || usage_error "missing value for --log"
      LOG_FILE=$2
      shift 2
      ;;
    --lock-file)
      [ "$#" -ge 2 ] && [ -n "$2" ] || usage_error "missing value for --lock-file"
      LOCK_FILE=$2
      shift 2
      ;;
    *)
      usage_error "unknown argument: $1"
      ;;
  esac
done

case "$REF" in
  -*) usage_error "--ref must not start with '-': $REF" ;;
esac

worker_main() {
  [ -n "$REPO_ROOT" ] && [ -n "$REF" ] && [ -n "$COMMIT" ] && [ -n "$VALIDATOR" ] &&
    [ -n "$WORKTREE_DIR" ] && [ -n "$LOG_FILE" ] && [ -n "$LOCK_FILE" ] ||
    die "internal worker invocation is missing required arguments"

  local cache_dir lock_sha installed_sha repo_common wt_common status=0
  local resolved_worktree resolved_repo
  trap 'status=$?; log "finished with status $status"; exit $status' EXIT

  resolved_worktree=$(realpath -m -- "$WORKTREE_DIR") || {
    log "cannot resolve gate worktree path: $WORKTREE_DIR"
    exit 1
  }
  resolved_repo=$(realpath -m -- "$REPO_ROOT") || {
    log "cannot resolve repository root: $REPO_ROOT"
    exit 1
  }
  if [ "$resolved_worktree" = "$resolved_repo" ]; then
    log "refusing to use the source checkout as the gate worktree: $WORKTREE_DIR"
    exit 1
  fi
  command -v git >/dev/null 2>&1 || {
    log "git not found in PATH"
    exit 1
  }
  command -v pnpm >/dev/null 2>&1 || {
    log "pnpm not found in PATH"
    exit 1
  }
  command -v sha256sum >/dev/null 2>&1 || {
    log "sha256sum not found in PATH"
    exit 1
  }

  cache_dir=$(dirname -- "$LOCK_FILE")
  mkdir -p "$cache_dir" "$(dirname -- "$WORKTREE_DIR")" || {
    log "cannot create cache directories under $cache_dir"
    exit 1
  }
  # Record the live worker PID in the lock file; the lock itself is fd 9,
  # inherited from the launcher and held until this process exits.
  printf 'pid=%s\nref=%s\ncommit=%s\nstarted=%s\nworktree=%s\nlog=%s\n' \
    "$$" "$REF" "$COMMIT" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$WORKTREE_DIR" "$LOG_FILE" \
    >"$LOCK_FILE" 2>/dev/null || true

  repo_common=$(git -C "$REPO_ROOT" rev-parse --path-format=absolute --git-common-dir 2>/dev/null) || {
    log "cannot inspect git common dir for $REPO_ROOT"
    exit 1
  }
  if [ -e "$WORKTREE_DIR/.git" ]; then
    if ! git -C "$WORKTREE_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
      log "gate worktree path exists but is not a git worktree: $WORKTREE_DIR"
      exit 1
    fi
    wt_common=$(git -C "$WORKTREE_DIR" rev-parse --path-format=absolute --git-common-dir 2>/dev/null) || {
      log "cannot inspect git common dir for $WORKTREE_DIR"
      exit 1
    }
    local resolved_wt_common resolved_repo_common
    resolved_wt_common=$(realpath -m -- "$wt_common") || {
      log "cannot resolve gate worktree git common dir: $wt_common"
      exit 1
    }
    resolved_repo_common=$(realpath -m -- "$repo_common") || {
      log "cannot resolve repository git common dir: $repo_common"
      exit 1
    }
    if [ "$resolved_wt_common" != "$resolved_repo_common" ]; then
      log "gate worktree belongs to a different repository: $WORKTREE_DIR"
      exit 1
    fi
    log "updating gate worktree to $REF ($COMMIT)"
    git -C "$WORKTREE_DIR" checkout --detach --force "$COMMIT" || {
      log "git checkout --detach failed in $WORKTREE_DIR"
      exit 1
    }
    # -fd (without -x) removes untracked non-ignored files while preserving
    # ignored node_modules and apps/docs/.seo-audit.
    git -C "$WORKTREE_DIR" clean -fd || {
      log "git clean -fd failed in $WORKTREE_DIR"
      exit 1
    }
  elif [ -e "$WORKTREE_DIR" ]; then
    log "gate worktree path exists but is not a git worktree: $WORKTREE_DIR"
    exit 1
  else
    log "creating gate worktree at $WORKTREE_DIR for $REF ($COMMIT)"
    # --force recovers a stale prunable registration left after the cache
    # directory was deleted, without pruning unrelated worktrees. Only used in
    # this branch, where the target path does not exist.
    git -C "$REPO_ROOT" worktree add --force --detach "$WORKTREE_DIR" "$COMMIT" || {
      log "git worktree add failed for $WORKTREE_DIR"
      exit 1
    }
  fi

  cd "$WORKTREE_DIR" || {
    log "cannot enter gate worktree: $WORKTREE_DIR"
    exit 1
  }
  if [ ! -f pnpm-lock.yaml ]; then
    log "worktree has no pnpm-lock.yaml at $REF"
    exit 1
  fi

  lock_sha=$(sha256sum pnpm-lock.yaml)
  lock_sha=${lock_sha%% *}
  installed_sha=""
  if [ -f "$cache_dir/node_modules.sha256" ]; then
    installed_sha=$(cat "$cache_dir/node_modules.sha256" 2>/dev/null || true)
  fi
  if [ ! -f node_modules/.modules.yaml ] || [ "$lock_sha" != "$installed_sha" ]; then
    log "installing worktree dependencies: pnpm install --frozen-lockfile"
    pnpm install --frozen-lockfile || {
      log "pnpm install --frozen-lockfile failed"
      exit 1
    }
    printf '%s\n' "$lock_sha" >"$cache_dir/node_modules.sha256.tmp" &&
      mv "$cache_dir/node_modules.sha256.tmp" "$cache_dir/node_modules.sha256" || {
      log "cannot write node_modules stamp in $cache_dir"
      exit 1
    }
  else
    log "reusing cached worktree node_modules (lockfile unchanged)"
  fi

  log "running full SEO gate: pnpm seo:gate --validator-ssh $VALIDATOR"
  log "artifacts: $WORKTREE_DIR/apps/docs/.seo-audit/<runId>"
  status=0
  pnpm seo:gate --validator-ssh "$VALIDATOR" || status=$?
  log "SEO gate exited with status $status"
  log "artifacts: $WORKTREE_DIR/apps/docs/.seo-audit/<runId>; log: $LOG_FILE"
  exit "$status"
}

if [ "$WORKER" -eq 1 ]; then
  worker_main
  exit $?
fi

if [ -n "$REPO_ROOT" ] || [ -n "$COMMIT" ] || [ -n "$WORKTREE_DIR" ] || [ -n "$LOG_FILE" ] ||
  [ -n "$LOCK_FILE" ]; then
  usage_error "internal worker options are not accepted directly"
fi

if [ -z "$VALIDATOR" ]; then
  VALIDATOR=${SEO_VALIDATOR_SSH:-}
fi
if [ -z "$VALIDATOR" ]; then
  usage_error "validator host required: pass --validator-ssh <host> or set SEO_VALIDATOR_SSH"
fi

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P) || die "cannot resolve script directory"
script_path="$script_dir/$(basename -- "${BASH_SOURCE[0]}")"
REPO_ROOT=$(git -C "$script_dir/.." rev-parse --show-toplevel 2>/dev/null) ||
  die "not inside a git checkout: $script_dir"
REPO_ROOT=$(realpath -m -- "$REPO_ROOT") || die "cannot resolve repository root path"

CACHE_DIR=${SEO_GATE_BG_CACHE:-${XDG_CACHE_HOME:-$HOME/.cache}/bdesign-seo-gate}
CACHE_DIR=$(realpath -m -- "$CACHE_DIR") || die "cannot resolve cache directory path"
WORKTREE_DIR=$(realpath -m -- "$CACHE_DIR/worktree") || die "cannot resolve gate worktree path"
LOCK_FILE=$(realpath -m -- "$CACHE_DIR/lock") || die "cannot resolve lock file path"
LOGS_DIR="$CACHE_DIR/logs"

if [ "$WORKTREE_DIR" = "$REPO_ROOT" ]; then
  die "gate worktree path equals source checkout: $WORKTREE_DIR"
fi
if [ "$LOCK_FILE" = "$REPO_ROOT" ]; then
  die "invalid lock file path: $LOCK_FILE"
fi

COMMIT=$(git -C "$REPO_ROOT" rev-parse --verify --quiet "${REF}^{commit}") ||
  die "cannot resolve --ref '$REF' in $REPO_ROOT (fetch the ref first)"

timestamp=$(date -u +%Y%m%dT%H%M%SZ)
slug=$(printf '%s' "$REF" | sed -E 's/[^A-Za-z0-9._-]+/-/g; s/^-+//; s/-+$//')
[ -n "$slug" ] || slug="ref"
LOG_FILE="$LOGS_DIR/${timestamp}-${slug}.log"
if [ -e "$LOG_FILE" ]; then
  LOG_FILE="${LOG_FILE%.log}-$$.log"
fi
ARTIFACT_DIR="$WORKTREE_DIR/apps/docs/.seo-audit"

if command -v ionice >/dev/null 2>&1 && ionice -c 3 true >/dev/null 2>&1; then
  launch_prefix=(ionice -c 3 nice -n 19)
else
  launch_prefix=(nice -n 19)
fi

worker_cmd=(
  bash "$script_path" --worker
  --repo "$REPO_ROOT"
  --ref "$REF"
  --commit "$COMMIT"
  --validator-ssh "$VALIDATOR"
  --worktree "$WORKTREE_DIR"
  --log "$LOG_FILE"
  --lock-file "$LOCK_FILE"
)

if [ "$DRY_RUN" -eq 1 ]; then
  printf 'dry-run: nothing created, locked or started\n'
  printf 'repo: %s\n' "$REPO_ROOT"
  printf 'ref: %s\n' "$REF"
  printf 'commit: %s\n' "$COMMIT"
  printf 'validator-ssh: %s\n' "$VALIDATOR"
  printf 'cache: %s\n' "$CACHE_DIR"
  printf 'worktree: %s\n' "$WORKTREE_DIR"
  printf 'lock: %s\n' "$LOCK_FILE"
  printf 'log: %s\n' "$LOG_FILE"
  printf 'artifacts: %s/<runId>\n' "$ARTIFACT_DIR"
  printf 'gate: pnpm seo:gate --validator-ssh %s\n' "$VALIDATOR"
  printf 'launch (cwd %s): ' "$WORKTREE_DIR"
  printf '%q ' setsid nohup "${launch_prefix[@]}" "${worker_cmd[@]}"
  printf '>> %q 2>&1 < /dev/null &\n' "$LOG_FILE"
  exit 0
fi

command -v git >/dev/null 2>&1 || die "git not found in PATH"
command -v flock >/dev/null 2>&1 || die "flock not found in PATH"
command -v setsid >/dev/null 2>&1 || die "setsid not found in PATH"
command -v nohup >/dev/null 2>&1 || die "nohup not found in PATH"
command -v nice >/dev/null 2>&1 || die "nice not found in PATH"

mkdir -p "$CACHE_DIR" "$LOGS_DIR" || die "cannot create cache directories under $CACHE_DIR"

# Append mode does not truncate an existing lock file before the flock probe,
# so a concurrent invocation can read the running job's metadata.
exec 9>>"$LOCK_FILE" || die "cannot open lock file: $LOCK_FILE"
if ! flock -n 9; then
  {
    printf 'seo-gate-bg: another run holds the lock: %s\n' "$LOCK_FILE"
    if [ -s "$LOCK_FILE" ]; then
      printf '%s\n' '--- running job ---'
      cat "$LOCK_FILE"
    fi
    printf 'seo-gate-bg: refusing to start a second run; wait for it to finish or inspect the log above.\n'
  } >&2
  exit 1
fi

started_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)
# Write through the same inode (no rename) so the lock remains on this file.
printf 'pid=%s\nref=%s\ncommit=%s\nstarted=%s\nworktree=%s\nlog=%s\n' \
  "starting" "$REF" "$COMMIT" "$started_at" "$WORKTREE_DIR" "$LOG_FILE" >"$LOCK_FILE"

: >"$LOG_FILE" || die "cannot create log file: $LOG_FILE"
ln -sfn "$(basename -- "$LOG_FILE")" "$LOGS_DIR/latest.log" ||
  die "cannot update latest log link in $LOGS_DIR"

if [ "$FOREGROUND" -eq 1 ]; then
  printf 'seo-gate-bg: running in foreground (ref %s, validator-ssh %s)\n' "$REF" "$VALIDATOR"
  set -o pipefail
  "${launch_prefix[@]}" "${worker_cmd[@]}" 2>&1 | tee -a "$LOG_FILE"
  status=${PIPESTATUS[0]}
  printf 'seo-gate-bg: finished status=%s log=%s\n' "$status" "$LOG_FILE" >&2
  exit "$status"
fi

setsid nohup "${launch_prefix[@]}" "${worker_cmd[@]}" >>"$LOG_FILE" 2>&1 </dev/null &
child_pid=$!

printf 'seo-gate-bg: started background SEO gate\n'
printf '  pid: %s\n' "$child_pid"
printf '  ref: %s (%s)\n' "$REF" "$COMMIT"
printf '  validator-ssh: %s\n' "$VALIDATOR"
printf '  worktree: %s\n' "$WORKTREE_DIR"
printf '  artifacts: %s/<runId>\n' "$ARTIFACT_DIR"
printf '  log: %s\n' "$LOG_FILE"
printf '  lock: %s\n' "$LOCK_FILE"
exit 0
