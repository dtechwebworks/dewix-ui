import type { InputValidationRules, ValidationRule } from "./Input.types.js";

function unwrapRule<T>(rule: ValidationRule<T>): { value: T; message?: string } {
  if (
    typeof rule === "object" &&
    rule !== null &&
    !(rule instanceof RegExp) &&
    "value" in rule
  ) {
    return { value: rule.value, message: rule.message };
  }
  return { value: rule as T };
}

/**
 * Evaluates built-in validation rules for an input string value.
 * Returns the first failing error message, or `undefined` when valid.
 */
export function validateInputValue(
  value: string,
  rules?: InputValidationRules
): string | undefined {
  if (!rules) {
    return undefined;
  }

  const trimmed = value.trim();

  if (rules.required) {
    if (trimmed.length === 0) {
      return typeof rules.required === "string"
        ? rules.required
        : "This field is required";
    }
  } else if (trimmed.length === 0) {
    // Optional empty values skip remaining rules (including numeric min/max).
    return undefined;
  }

  if (rules.minLength !== undefined) {
    const { value: minLen, message } = unwrapRule(rules.minLength);
    if (value.length < minLen) {
      return message ?? `Must be at least ${minLen} characters`;
    }
  }

  if (rules.maxLength !== undefined) {
    const { value: maxLen, message } = unwrapRule(rules.maxLength);
    if (value.length > maxLen) {
      return message ?? `Must be at most ${maxLen} characters`;
    }
  }

  if (rules.min !== undefined) {
    const { value: minVal, message } = unwrapRule(rules.min);
    const num = Number(value);
    if (Number.isNaN(num) || num < minVal) {
      return message ?? `Must be at least ${minVal}`;
    }
  }

  if (rules.max !== undefined) {
    const { value: maxVal, message } = unwrapRule(rules.max);
    const num = Number(value);
    if (Number.isNaN(num) || num > maxVal) {
      return message ?? `Must be at most ${maxVal}`;
    }
  }

  if (rules.pattern !== undefined) {
    const { value: regex, message } = unwrapRule(rules.pattern);
    if (regex.global || regex.sticky) {
      regex.lastIndex = 0;
    }
    if (!regex.test(value)) {
      return message ?? rules.message ?? "Invalid format";
    }
  }

  if (rules.validate !== undefined) {
    const result = rules.validate(value);
    if (typeof result === "string") {
      return result;
    }
    if (result === false) {
      return rules.message ?? "Invalid value";
    }
  }

  return undefined;
}
