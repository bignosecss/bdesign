# API shape agent eval

Deterministic evaluation harness for the flat component export contract (DECISIONS D48). It checks
that an agent working in a candidate worktree produces flat named component exports and flat
usage examples, and never reintroduces namespace objects or legacy aliases.

## Run

```bash
pnpm eval:api-shape --self-test
pnpm eval:api-shape --candidate <worktree> --scenario <id>
```

Scenarios live in `scenarios/*.txt` (prompt text for a live agent run):

- `add-multi-part-component` — add a `Tooltip` multi-part component following repository
  conventions.
- `dialog-usage-example` — write `examples/dialog-usage.tsx` with the flat Dialog imports.

`--candidate` grades an existing worktree: it runs the TypeScript AST component contract over
every component, scans active files for legacy namespace syntax, applies the scenario's assertions
and, when the candidate is a full workspace checkout with `node_modules`, runs its
`check-components` gate and React package check (`--no-gates` skips the candidate gate commands).
Results print pass/fail evidence and a JSON result; the exit status is 0 on pass and 1 on fail.

`--self-test` builds flat and legacy candidate fixtures in a temporary directory, asserts the
grader passes the flat candidate and fails the legacy control for every scenario, and prints the
evidence. It is deterministic and runs in `pnpm test`; the live agent run is explicitly invoked by
a foreman or human and is not a CI dependency or a model call.
