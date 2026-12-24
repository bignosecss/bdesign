/**
 * Shared kebab-case slug for component names, used by both the docs registry
 * and the shadcn registry so their item names can never drift apart.
 */
export function slugify(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}
