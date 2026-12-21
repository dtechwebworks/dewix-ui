import type { ThemeInput } from "../../theme/resolve.js";
import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  ElementType,
  FormHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
} from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";
import type { ButtonProps } from "../button/Button.types.js";

export type FormValues = Record<string, unknown>;
export type FormErrors<TValues extends FormValues = FormValues> = Partial<
  Record<keyof TValues & string, string>
> &
  Record<string, string | undefined>;

export type FormValidationMode = "onSubmit" | "onBlur" | "onChange" | "all";
export type FormVariant = "default" | "compact" | "comfortable";
export type FormLayout = "vertical" | "horizontal" | "inline";

export type FormStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "margin"
  | "width"
  | "maxWidth"
  | "shadow"
  | "opacity"
>;

export type ValidateFn<TValue = unknown, TValues extends FormValues = FormValues> = (
  value: TValue,
  values: TValues
) => string | boolean | undefined | Promise<string | boolean | undefined>;

export interface FieldRules<
  TValue = unknown,
  TValues extends FormValues = FormValues,
> {
  required?: boolean | string;
  minLength?: { value: number; message: string } | number;
  maxLength?: { value: number; message: string } | number;
  min?: { value: number; message: string } | number;
  max?: { value: number; message: string } | number;
  pattern?: { value: RegExp; message: string } | RegExp;
  validate?:
    | ValidateFn<TValue, TValues>
    | Record<string, ValidateFn<TValue, TValues>>;
}

export interface FormStateSnapshot<TValues extends FormValues = FormValues> {
  values: TValues;
  errors: FormErrors<TValues>;
  touched: Record<string, boolean>;
  dirty: Record<string, boolean>;
  isSubmitting: boolean;
  isValid: boolean;
  isDirty: boolean;
  isTouched: boolean;
  submitCount: number;
}

export interface FormRef<TValues extends FormValues = FormValues> {
  submit: () => Promise<void>;
  reset: (nextValues?: Partial<TValues>) => void;
  setValue: (
    name: string,
    value: unknown,
    options?: { shouldValidate?: boolean; shouldDirty?: boolean; shouldTouch?: boolean }
  ) => void;
  getValue: (name: string) => unknown;
  getValues: () => TValues;
  setError: (name: string, message: string | undefined) => void;
  clearErrors: (name?: string) => void;
  validate: () => Promise<boolean>;
  validateField: (name: string) => Promise<boolean>;
  getState: () => FormStateSnapshot<TValues>;
}

export interface FormProps<TValues extends FormValues = FormValues>
  extends Omit<
      FormHTMLAttributes<HTMLFormElement>,
      "onSubmit" | "onChange" | "onReset" | "color"
    >,
    FormStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Initial values for uncontrolled form */
  initialValues?: TValues;
  /** Default values alias for initialValues */
  defaultValues?: TValues;
  /** Controlled values */
  values?: TValues;
  /** Layout direction */
  layout?: FormLayout;
  /** Visual spacing variant */
  variant?: FormVariant;
  /** Validation trigger mode */
  mode?: FormValidationMode;
  /** Re-validation mode after first submit */
  reValidateMode?: "onChange" | "onBlur" | "onSubmit";
  /** Disable all fields in the form */
  disabled?: boolean;
  /** Reset form to initial values after successful onSubmit */
  resetOnSubmit?: boolean;
  /** Focus first invalid field on failed submit */
  focusFirstError?: boolean;
  /** Form-level synchronous or asynchronous validator */
  validate?: (
    values: TValues
  ) => FormErrors<TValues> | Promise<FormErrors<TValues>>;
  /** Submit callback receiving typed values */
  onSubmit?: (values: TValues) => void | Promise<void>;
  /** Change callback when any field value updates */
  onChange?: (values: TValues) => void;
  /** Reset callback */
  onReset?: (values: TValues) => void;
  /** Gap between form fields */
  gap?: CSSProperties["gap"];
  /** Data-driven field configurations */
  fields?: FormFieldConfig<TValues>[];
  /** Data-driven fieldset sections */
  sections?: FormSectionConfig<TValues>[];
  /** Submit button label when using data-driven `fields`/`sections` */
  submitLabel?: ReactNode;
  /** Reset button label when `showReset` is enabled */
  resetLabel?: ReactNode;
  /** Show submit button automatically for data-driven `fields`/`sections`. Defaults to `true`. */
  showSubmit?: boolean;
  /** Show reset button automatically for data-driven `fields`/`sections`. Defaults to `false`. */
  showReset?: boolean;
  /** Disable submit button when form is invalid */
  disableWhenInvalid?: boolean;
  /** Custom footer/actions area */
  actions?: ReactNode;
  children?: ReactNode;
}

export interface FormFieldConfig<
  TValues extends FormValues = FormValues,
  TComponent extends ElementType = ElementType,
> {
  name: (keyof TValues & string) | string;
  label?: ReactNode;
  description?: ReactNode;
  rules?: FieldRules<unknown, TValues>;
  component?: TComponent;
  componentProps?: Record<string, unknown>;
  render?: (props: FormControlRenderProps<unknown>) => ReactNode;
  layout?: FormLayout;
  disabled?: boolean;
  required?: boolean;
  hidden?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface FormSectionConfig<TValues extends FormValues = FormValues> {
  legend?: ReactNode;
  disabled?: boolean;
  fields: FormFieldConfig<TValues>[];
  className?: string;
  style?: CSSProperties;
}

export interface FormFieldProps<
  TValue = unknown,
  TValues extends FormValues = FormValues,
> {
  name: string;
  rules?: FieldRules<TValue, TValues>;
  layout?: FormLayout;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface FormLabelProps
  extends Omit<LabelHTMLAttributes<HTMLLabelElement>, "color"> {
  required?: boolean;
  children?: ReactNode;
}

export interface FormControlRenderProps<TValue = unknown> {
  id: string;
  name: string;
  value: TValue;
  checked?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  "aria-invalid"?: boolean;
  "aria-required"?: boolean;
  "aria-describedby"?: string;
  onChange: (...args: unknown[]) => void;
  onBlur: () => void;
}

export type FormControlProps<TAs extends ElementType = ElementType> = {
  /** DEWIX or custom component to render, or intrinsic element tag */
  as?: TAs;
  /** Prop name for value binding (auto-detected for Switch/checkbox) */
  valuePropName?: "value" | "checked";
  /** Render-prop or single element child */
  children?:
    | ReactNode
    | ((fieldProps: FormControlRenderProps) => ReactNode);
} & Omit<
  ComponentPropsWithoutRef<TAs>,
  "as" | "children" | "valuePropName"
> &
  Record<string, unknown>;

export interface FormDescriptionProps {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface FormMessageProps {
  variant?: "error" | "success";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface FormSubmitProps extends Omit<ButtonProps, "type"> {
  /** Disable submit button when form is invalid */
  disableWhenInvalid?: boolean;
  children?: ReactNode;
}

export interface FormFieldsetProps {
  legend?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
