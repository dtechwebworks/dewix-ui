import { createContext, useContext } from "react";
import type {
  FieldRules,
  FormErrors,
  FormLayout,
  FormStateSnapshot,
  FormValues,
} from "./Form.types.js";

export interface RegisteredField {
  name: string;
  rules?: FieldRules<unknown, FormValues>;
  controlId: string;
}

export interface FormStore<TValues extends FormValues = FormValues> {
  getSnapshot: () => FormStateSnapshot<TValues>;
  getFieldValue: (name: string) => unknown;
  getFieldError: (name: string) => string | undefined;
  isFieldTouched: (name: string) => boolean;
  isFieldDirty: (name: string) => boolean;
  setFieldValue: (
    name: string,
    value: unknown,
    options?: {
      shouldValidate?: boolean;
      shouldDirty?: boolean;
      shouldTouch?: boolean;
    }
  ) => void;
  setFieldTouched: (name: string) => void;
  setFieldError: (name: string, message: string | undefined) => void;
  clearErrors: (name?: string) => void;
  validateField: (name: string) => Promise<boolean>;
  validateAll: () => Promise<boolean>;
  reset: (nextValues?: Partial<TValues>) => void;
  submit: () => Promise<void>;
  registerField: (field: RegisteredField) => () => void;
  subscribeField: (name: string, listener: () => void) => () => void;
  subscribeGlobal: (listener: () => void) => () => void;
  layout: FormLayout;
  disabled: boolean;
}

export interface FormFieldContextValue {
  name: string;
  controlId: string;
  descriptionId: string;
  messageId: string;
  labelId: string;
  required: boolean;
  disabled: boolean;
  hasDescription: boolean;
  setHasDescription: (present: boolean) => void;
  hasMessage: boolean;
  setHasMessage: (present: boolean) => void;
}

export const FormStoreContext = createContext<FormStore | null>(null);
export const FormFieldContext = createContext<FormFieldContextValue | null>(
  null
);

export function useFormContext<
  TValues extends FormValues = FormValues,
>(): FormStore<TValues> {
  const ctx = useContext(FormStoreContext);
  if (!ctx) {
    throw new Error("useFormContext must be used inside a <Form> component.");
  }
  return ctx as unknown as FormStore<TValues>;
}

export function useFormFieldContext(): FormFieldContextValue {
  const ctx = useContext(FormFieldContext);
  if (!ctx) {
    throw new Error(
      "Form field helpers must be used inside a FormField context."
    );
  }
  return ctx;
}

export type { FormErrors };
