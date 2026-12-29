/**
 * Explicit JSON Schema validator for component metadata, with no external
 * dependency. Supports the keywords used by meta.schema.json: $ref (local
 * JSON pointers), anyOf, type, enum, required, properties,
 * additionalProperties, items, minItems, minProperties, minLength and pattern.
 *
 * Returns human-readable errors prefixed with the JSON path of the offending
 * value; the empty array means the metadata matches the schema.
 */

function typeName(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function matchesType(value, type) {
  if (Array.isArray(type)) return type.some((entry) => matchesType(value, entry));
  switch (type) {
    case "string":
      return typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
    case "array":
      return Array.isArray(value);
    case "object":
      return value !== null && typeof value === "object" && !Array.isArray(value);
    case "null":
      return value === null;
    default:
      return true;
  }
}

function formatPath(base, key) {
  if (typeof key === "number") return `${base}[${key}]`;
  if (/^[A-Za-z_$][\w$]*$/.test(key)) return base ? `${base}.${key}` : key;
  return `${base}[${JSON.stringify(key)}]`;
}

function describeExpected(type) {
  return Array.isArray(type) ? type.join(" | ") : type;
}

function resolveRef(rootSchema, ref) {
  if (!ref.startsWith("#/")) throw new Error(`unsupported $ref "${ref}"`);
  const segments = ref
    .slice(2)
    .split("/")
    .map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~"));
  let target = rootSchema;
  for (const segment of segments) {
    if (target === null || typeof target !== "object" || !(segment in target)) {
      throw new Error(`unresolved $ref "${ref}"`);
    }
    target = target[segment];
  }
  return target;
}

function validate(value, schema, path, errors, rootSchema) {
  if (schema.$ref) {
    validate(value, resolveRef(rootSchema, schema.$ref), path, errors, rootSchema);
    return;
  }

  if (schema.anyOf) {
    const matched = schema.anyOf.some((branch) => {
      const branchErrors = [];
      validate(value, branch, path, branchErrors, rootSchema);
      return branchErrors.length === 0;
    });
    if (!matched) {
      const expected = schema.anyOf
        .map((branch) => (branch.type ? describeExpected(branch.type) : "value"))
        .join(", ");
      errors.push(`${path || "root"}: expected ${expected}, got ${typeName(value)}`);
      return;
    }
  }

  if (schema.type && !matchesType(value, schema.type)) {
    errors.push(
      `${path || "root"}: expected ${describeExpected(schema.type)}, got ${typeName(value)}`,
    );
    return;
  }

  if (schema.enum && !schema.enum.some((allowed) => Object.is(allowed, value))) {
    errors.push(
      `${path || "root"}: must be one of ${schema.enum.map((entry) => JSON.stringify(entry)).join(", ")}; got ${JSON.stringify(value)}`,
    );
  }

  if (typeof value === "string") {
    if (schema.minLength === 1 && value.length === 0) {
      errors.push(`${path || "root"}: must be a non-empty string`);
    } else if (typeof schema.minLength === "number" && value.length < schema.minLength) {
      errors.push(`${path || "root"}: must be at least ${schema.minLength} character(s) long`);
    }
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      errors.push(`${path || "root"}: must match ${schema.pattern}`);
    }
  }

  if (Array.isArray(value)) {
    if (typeof schema.minItems === "number" && value.length < schema.minItems) {
      errors.push(
        `${path || "root"}: must contain at least ${schema.minItems} item(s), got ${value.length}`,
      );
    }
    if (schema.items) {
      for (const [index, item] of value.entries()) {
        validate(item, schema.items, formatPath(path, index), errors, rootSchema);
      }
    }
  }

  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    if (
      typeof schema.minProperties === "number" &&
      Object.keys(value).length < schema.minProperties
    ) {
      errors.push(
        `${path || "root"}: must contain at least ${schema.minProperties} field(s), got ${Object.keys(value).length}`,
      );
    }
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) {
        errors.push(`${formatPath(path, key)}: missing required field`);
      }
    }
    const properties = schema.properties ?? {};
    for (const [key, propertySchema] of Object.entries(properties)) {
      if (!Object.hasOwn(value, key)) continue;
      validate(value[key], propertySchema, formatPath(path, key), errors, rootSchema);
    }
    for (const [key, entry] of Object.entries(value)) {
      if (Object.hasOwn(properties, key)) continue;
      const additional = schema.additionalProperties;
      if (additional === false) {
        errors.push(`${formatPath(path, key)}: unexpected field`);
      } else if (additional && typeof additional === "object") {
        validate(entry, additional, formatPath(path, key), errors, rootSchema);
      }
    }
  }
}

/** Validate component metadata against meta.schema.json; returns error strings. */
export function validateComponentMeta(meta, schema) {
  const errors = [];
  validate(meta, schema, "", errors, schema);
  return errors;
}
