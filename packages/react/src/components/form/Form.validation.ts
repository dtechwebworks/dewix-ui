import type { FieldRules, FormValues, ValidateFn } from "./Form.types.js";

/**
 * Reads a possibly nested path ("user.email") from an object safely.
 */
export function getByPath(obj: unknown, path: string): unknown {
  if (!obj || typeof obj !== "object" || !path) return undefined;
  if (Object.prototype.hasOwnProperty.call(obj, path)) {
    return (obj as Record<string, unknown>)[path];
  }
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/**
 * Immutably sets a possibly nested path ("user.email") in an object.
 */
export function setByPath<T extends FormValues>(
  obj: T,
  path: string,
  value: unknown
): T {
  const parts = path.split(".");
  if (parts.length === 1) {
    return { ...obj, [path]: value };
  }
  const clone: Record<string, unknown> = { ...obj };
  let cursor = clone;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i]!;
    const existing = cursor[key];
    cursor[key] =
      existing && typeof existing === "object" && !Array.isArray(existing)
        ? { ...(existing as Record<string, unknown>) }
        : {};
    cursor = cursor[key] as Record<string, unknown>;
  }
  const leaf = parts[parts.length - 1]!;
  cursor[leaf] = value;
  return clone as T;
}

function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "boolean") return value === false;
  return false;
}

async function runSingleValidate<TValues extends FormValues>(
  fn: ValidateFn<unknown, TValues>,
  value: unknown,
  allValues: TValues
): Promise<string | undefined> {
  const result = await fn(value, allValues);
  if (typeof result === "string" && result.length > 0) return result;
  if (result === false) return "Invalid value";
  return undefined;
}

/**
 * Validates a single field against its FieldRules in priority order:
 * required -> minLength -> maxLength -> min -> max -> pattern -> custom validate.
 */
export async function validateFieldWithRules<TValues extends FormValues>(
  value: unknown,
  rules: FieldRules<unknown, TValues> | undefined,
  allValues: TValues
): Promise<string | undefined> {
  if (!rules) return undefined;

  if (rules.required) {
    if (isEmptyValue(value)) {
      return typeof rules.required === "string"
        ? rules.required
        : "This field is required";
    }
  }

  // Skip remaining rules if empty and not required
  if (value === undefined || value === null || value === "") {
    if (rules.validate) {
      if (typeof rules.validate === "function") {
        return runSingleValidate(rules.validate, value, allValues);
      }
      for (const fn of Object.values(rules.validate)) {
        const err = await runSingleValidate(fn, value, allValues);
        if (err) return err;
      }
    }
    return undefined;
  }

  if (rules.minLength !== undefined && typeof value === "string") {
    const minLen =
      typeof rules.minLength === "number" ? rules.minLength : rules.minLength.value;
    const msg =
      typeof rules.minLength === "number"
        ? `Must be at least ${minLen} characters`
        : rules.minLength.message;
    if (value.length < minLen) return msg;
  }

  if (rules.maxLength !== undefined && typeof value === "string") {
    const maxLen =
      typeof rules.maxLength === "number" ? rules.maxLength : rules.maxLength.value;
    const msg =
      typeof rules.maxLength === "number"
        ? `Must be at most ${maxLen} characters`
        : rules.maxLength.message;
    if (value.length > maxLen) return msg;
  }

  if (rules.min !== undefined) {
    const num = typeof value === "number" ? value : Number(value);
    const minVal = typeof rules.min === "number" ? rules.min : rules.min.value;
    const msg =
      typeof rules.min === "number"
        ? `Must be at least ${minVal}`
        : rules.min.message;
    if (!Number.isNaN(num) && num < minVal) return msg;
  }

  if (rules.max !== undefined) {
    const num = typeof value === "number" ? value : Number(value);
    const maxVal = typeof rules.max === "number" ? rules.max : rules.max.value;
    const msg =
      typeof rules.max === "number"
        ? `Must be at most ${maxVal}`
        : rules.max.message;
    if (!Number.isNaN(num) && num > maxVal) return msg;
  }

  if (rules.pattern !== undefined && typeof value === "string") {
    const regex =
      rules.pattern instanceof RegExp ? rules.pattern : rules.pattern.value;
    const msg =
      rules.pattern instanceof RegExp ? "Invalid format" : rules.pattern.message;
    // Reset lastIndex in case caller passed a global RegExp
    regex.lastIndex = 0;
    if (!regex.test(value)) return msg;
  }

  if (rules.validate) {
    if (typeof rules.validate === "function") {
      return runSingleValidate(rules.validate, value, allValues);
    }
    for (const fn of Object.values(rules.validate)) {
      const err = await runSingleValidate(fn, value, allValues);
      if (err) return err;
    }
  }

  return undefined;
}
