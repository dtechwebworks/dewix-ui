import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  otpInputAlignClasses,
  otpInputCellBaseClasses,
  otpInputErrorClasses,
  otpInputHelperClasses,
  otpInputLabelClasses,
  otpInputRootClasses,
  otpInputSizeClasses,
  otpInputVariantClasses,
} from "./OTPInput.styles.js";
import type { OTPInputProps, OTPInputType } from "./OTPInput.types.js";

function isValidOTPChar(char: string, type: OTPInputType): boolean {
  if (char.length !== 1) return false;
  if (type === "number") return /^[0-9]$/.test(char);
  if (type === "alphanumeric") return /^[a-zA-Z0-9]$/.test(char);
  return /^\S$/.test(char);
}

function filterOTPChars(raw: string, type: OTPInputType): string[] {
  const out: string[] = [];
  for (const ch of raw) {
    if (isValidOTPChar(ch, type)) out.push(ch);
  }
  return out;
}

function toFixedSlots(
  raw: string | undefined,
  length: number,
  type: OTPInputType
): string[] {
  const slots = Array.from({ length }, () => "");
  if (!raw) return slots;
  const valid = filterOTPChars(raw, type);
  for (let i = 0; i < Math.min(length, valid.length); i++) {
    slots[i] = valid[i]!;
  }
  return slots;
}

export const OTPInput = forwardRef<HTMLDivElement, OTPInputProps>(
  function OTPInput(props, forwardedRef) {
    const {
      length: rawLength = 6,
      value: controlledValue,
      defaultValue,
      onChange,
      onComplete,
      type = "number",
      mask = false,
      placeholder = "",
      disabled = false,
      readOnly = false,
      autoFocus = false,
      required = false,
      name,
      label,
      error,
      helperText,
      size = "md",
      variant = "outline",
      gap = "0.5rem",
      align = "start",
      inputClassName,
      className,
      style,
      id: providedId,
      "aria-label": ariaLabel = "One-time password",
      "aria-describedby": consumerDescribedBy,
      ...restProps
    } = props;

    const length = Math.max(1, Math.floor(rawLength));

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-otp-${generatedId}`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;

    const hasError = Boolean(error);
    const errorMessage = typeof error === "boolean" ? undefined : error;

    const isControlled = controlledValue !== undefined;
    const [uncontrolledSlots, setUncontrolledSlots] = useState<string[]>(() =>
      toFixedSlots(defaultValue, length, type)
    );

    const slots = useMemo(
      () =>
        isControlled
          ? toFixedSlots(controlledValue, length, type)
          : uncontrolledSlots.length === length
            ? uncontrolledSlots
            : toFixedSlots(uncontrolledSlots.join(""), length, type),
      [isControlled, controlledValue, length, type, uncontrolledSlots]
    );

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const lastCompletedRef = useRef<string | null>(null);

    useEffect(() => {
      if (autoFocus && !disabled) {
        inputRefs.current[0]?.focus();
      }
    }, [autoFocus, disabled]);

    const focusSlot = (index: number) => {
      const clamped = Math.max(0, Math.min(length - 1, index));
      inputRefs.current[clamped]?.focus();
      inputRefs.current[clamped]?.select?.();
    };

    const commitSlots = useCallback(
      (nextSlots: string[]) => {
        if (!isControlled) {
          setUncontrolledSlots(nextSlots);
        }
        const joined = nextSlots.join("");
        onChange?.(joined);

        const isFull = nextSlots.every((c) => c.length === 1);
        if (isFull && lastCompletedRef.current !== joined) {
          lastCompletedRef.current = joined;
          onComplete?.(joined);
        } else if (!isFull) {
          lastCompletedRef.current = null;
        }
      },
      [isControlled, onChange, onComplete]
    );

    const handleChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;
      const raw = e.target.value;

      if (raw === "") {
        const next = [...slots];
        next[index] = "";
        commitSlots(next);
        return;
      }

      const validChars = filterOTPChars(raw, type);
      if (validChars.length === 0) return;

      // Support single char or multi-char (e.g. mobile OS autofill)
      if (validChars.length === 1) {
        const next = [...slots];
        next[index] = validChars[0]!;
        commitSlots(next);
        if (index < length - 1) {
          focusSlot(index + 1);
        }
        return;
      }

      const next = [...slots];
      let cursor = index;
      for (const ch of validChars) {
        if (cursor >= length) break;
        next[cursor] = ch;
        cursor += 1;
      }
      commitSlots(next);
      focusSlot(Math.min(cursor, length - 1));
    };

    const handleKeyDown = (
      index: number,
      e: KeyboardEvent<HTMLInputElement>
    ) => {
      if (disabled) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (index > 0) focusSlot(index - 1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (index < length - 1) focusSlot(index + 1);
        return;
      }
      if (e.key === "Home") {
        e.preventDefault();
        focusSlot(0);
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        focusSlot(length - 1);
        return;
      }

      if (readOnly) return;

      if (e.key === "Backspace") {
        e.preventDefault();
        const next = [...slots];
        if (next[index]) {
          next[index] = "";
          commitSlots(next);
        } else if (index > 0) {
          next[index - 1] = "";
          commitSlots(next);
          focusSlot(index - 1);
        }
        return;
      }

      if (e.key === "Delete") {
        e.preventDefault();
        if (slots[index]) {
          const next = [...slots];
          next[index] = "";
          commitSlots(next);
        }
      }
    };

    const handlePaste = (
      index: number,
      e: ClipboardEvent<HTMLInputElement>
    ) => {
      if (disabled || readOnly) return;
      e.preventDefault();
      const pasted = e.clipboardData?.getData("text") ?? "";
      const validChars = filterOTPChars(pasted, type);
      if (validChars.length === 0) return;

      const next = [...slots];
      let cursor = index;
      for (const ch of validChars) {
        if (cursor >= length) break;
        next[cursor] = ch;
        cursor += 1;
      }
      commitSlots(next);
      focusSlot(Math.min(cursor, length - 1));
    };

    const describedBy =
      [
        consumerDescribedBy,
        errorMessage ? errorId : null,
        !errorMessage && helperText ? helperId : null,
      ]
        .filter(Boolean)
        .join(" ") || undefined;

    const { margin, opacity, ...cellStyleProps } = styleProps;
    const cellResolvedStyle = resolveStyleProps(cellStyleProps);
    const rootResolvedStyle = resolveStyleProps({ margin, opacity }, style);

    const joinedValue = slots.join("");

    return (
      <div
        ref={forwardedRef}
        className={cn(otpInputRootClasses, className)}
        style={rootResolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <div id={labelId} className={otpInputLabelClasses}>
            <span>{label}</span>
            {required && (
              <span
                aria-hidden="true"
                className="text-[color:var(--dewix-color-danger,#dc2626)]"
              >
                *
              </span>
            )}
          </div>
        )}

        <div
          role="group"
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : ariaLabel}
          aria-describedby={describedBy}
          className={cn("flex flex-wrap items-center", otpInputAlignClasses[align])}
          style={{ gap }}
        >
          {slots.map((char, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              id={idx === 0 ? `${baseId}-input` : `${baseId}-input-${idx}`}
              type={mask ? "password" : "text"}
              inputMode={type === "number" ? "numeric" : "text"}
              pattern={type === "number" ? "[0-9]*" : undefined}
              autoComplete={idx === 0 ? "one-time-code" : "off"}
              maxLength={length}
              value={char}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              aria-label={`Digit ${idx + 1} of ${length}`}
              aria-invalid={hasError || undefined}
              aria-required={required || undefined}
              aria-describedby={describedBy}
              onChange={(e) => handleChange(idx, e)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={(e) => handlePaste(idx, e)}
              onFocus={(e) => e.currentTarget.select()}
              className={cn(
                otpInputCellBaseClasses,
                otpInputVariantClasses[variant],
                otpInputSizeClasses[size],
                hasError &&
                  "border-[color:var(--dewix-color-danger,#dc2626)] focus:border-[color:var(--dewix-color-danger,#dc2626)] focus:ring-[var(--dewix-color-danger,#dc2626)]",
                inputClassName
              )}
              style={cellResolvedStyle as CSSProperties}
            />
          ))}
        </div>

        {name && <input type="hidden" name={name} value={joinedValue} />}

        {errorMessage ? (
          <div id={errorId} role="alert" className={otpInputErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={otpInputHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
