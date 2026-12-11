import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ElementType,
  type FormEvent,
  type ReactElement,
  type Ref,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Button } from "../button/Button.js";
import { Choice } from "../choice/Choice.js";
import { Switch } from "../switch/Switch.js";
import {
  FormFieldContext,
  FormStoreContext,
  useFormContext,
  useFormFieldContext,
  type FormStore,
  type RegisteredField,
} from "./Form.context.js";
import {
  formDescriptionClasses,
  formErrorMessageClasses,
  formFieldLayoutClasses,
  formFieldsetClasses,
  formLabelClasses,
  formRootBaseClasses,
  formSuccessMessageClasses,
  formVariantGapClasses,
} from "./Form.styles.js";
import type {
  FormControlProps,
  FormControlRenderProps,
  FormDescriptionProps,
  FormErrors,
  FormFieldConfig,
  FormFieldProps,
  FormFieldsetProps,
  FormLabelProps,
  FormMessageProps,
  FormProps,
  FormRef,
  FormSectionConfig,
  FormStateSnapshot,
  FormSubmitProps,
  FormValues,
} from "./Form.types.js";
import {
  getByPath,
  setByPath,
  validateFieldWithRules,
} from "./Form.validation.js";

function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): Ref<T> {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as { current: T | null }).current = node;
    }
  };
}

function FormRootInner<TValues extends FormValues = FormValues>(
  props: FormProps<TValues>,
  forwardedRef: Ref<FormRef<TValues>>
) {
  const {
    initialValues,
    defaultValues,
    values: controlledValues,
    layout = "vertical",
    variant = "default",
    mode = "onSubmit",
    reValidateMode = "onChange",
    disabled = false,
    resetOnSubmit = false,
    focusFirstError = true,
    validate: formValidate,
    onSubmit,
    onChange,
    onReset,
    gap,
    fields,
    sections,
    submitLabel = "Submit",
    resetLabel = "Reset",
    showSubmit = true,
    showReset = false,
    disableWhenInvalid = false,
    actions,
    className,
    style,
    children,
    ...restProps
  } = props;

  const { styleProps, restProps: formRestProps } = extractStyleProps(
    restProps as Record<string, unknown>
  );

  const resolvedInitial = useMemo(
    () => ({ ...(defaultValues ?? initialValues ?? {}) } as TValues),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const isControlled = controlledValues !== undefined;
  const formElementRef = useRef<HTMLFormElement | null>(null);

  const valuesRef = useRef<TValues>(
    (controlledValues ?? resolvedInitial) as TValues
  );
  const errorsRef = useRef<FormErrors<TValues>>({});
  const touchedRef = useRef<Record<string, boolean>>({});
  const dirtyRef = useRef<Record<string, boolean>>({});
  const isSubmittingRef = useRef(false);
  const submitCountRef = useRef(0);
  const fieldsRef = useRef<Map<string, RegisteredField>>(new Map());
  const validationSeqRef = useRef<Map<string, number>>(new Map());

  const fieldListenersRef = useRef<Map<string, Set<() => void>>>(new Map());
  const globalListenersRef = useRef<Set<() => void>>(new Set());

  const snapshotRef = useRef<FormStateSnapshot<TValues>>({
    values: valuesRef.current,
    errors: errorsRef.current,
    touched: touchedRef.current,
    dirty: dirtyRef.current,
    isSubmitting: false,
    isValid: true,
    isDirty: false,
    isTouched: false,
    submitCount: 0,
  });

  const rebuildSnapshot = useCallback(() => {
    const hasErrors = Object.values(errorsRef.current).some(Boolean);
    const hasDirty = Object.values(dirtyRef.current).some(Boolean);
    const hasTouched = Object.values(touchedRef.current).some(Boolean);
    snapshotRef.current = {
      values: valuesRef.current,
      errors: { ...errorsRef.current },
      touched: { ...touchedRef.current },
      dirty: { ...dirtyRef.current },
      isSubmitting: isSubmittingRef.current,
      isValid: !hasErrors,
      isDirty: hasDirty,
      isTouched: hasTouched,
      submitCount: submitCountRef.current,
    };
  }, []);

  const notifyField = useCallback((name: string) => {
    const listeners = fieldListenersRef.current.get(name);
    if (listeners) {
      for (const listener of listeners) listener();
    }
  }, []);

  const notifyGlobal = useCallback(() => {
    rebuildSnapshot();
    for (const listener of globalListenersRef.current) listener();
  }, [rebuildSnapshot]);

  const notifyAllFields = useCallback(() => {
    for (const [, listeners] of fieldListenersRef.current) {
      for (const listener of listeners) listener();
    }
  }, []);

  // Sync controlled values
  useEffect(() => {
    if (isControlled && controlledValues) {
      valuesRef.current = controlledValues;
      notifyAllFields();
      notifyGlobal();
    }
  }, [isControlled, controlledValues, notifyAllFields, notifyGlobal]);

  const validateField = useCallback(
    async (name: string): Promise<boolean> => {
      const seq = (validationSeqRef.current.get(name) ?? 0) + 1;
      validationSeqRef.current.set(name, seq);

      const registered = fieldsRef.current.get(name);
      const val = getByPath(valuesRef.current, name);
      let errorMsg = await validateFieldWithRules(
        val,
        registered?.rules as never,
        valuesRef.current
      );

      if (!errorMsg && formValidate) {
        const formErrors = await formValidate(valuesRef.current);
        const formErr = formErrors?.[name];
        if (typeof formErr === "string" && formErr.length > 0) {
          errorMsg = formErr;
        }
      }

      // Discard stale async result
      if (validationSeqRef.current.get(name) !== seq) {
        return !errorsRef.current[name];
      }

      const prevErr = errorsRef.current[name];
      if (errorMsg) {
        errorsRef.current = { ...errorsRef.current, [name]: errorMsg };
      } else if (prevErr !== undefined) {
        const nextErrors = { ...errorsRef.current };
        delete nextErrors[name];
        errorsRef.current = nextErrors;
      }

      if (prevErr !== errorMsg) {
        notifyField(name);
        notifyGlobal();
      }
      return !errorMsg;
    },
    [formValidate, notifyField, notifyGlobal]
  );

  const validateAll = useCallback(async (): Promise<boolean> => {
    const nextErrors: FormErrors<TValues> = {};
    const entries = Array.from(fieldsRef.current.entries());

    await Promise.all(
      entries.map(async ([name, reg]) => {
        const val = getByPath(valuesRef.current, name);
        const err = await validateFieldWithRules(
          val,
          reg.rules as never,
          valuesRef.current
        );
        if (err) {
          (nextErrors as Record<string, string | undefined>)[name] = err;
        }
      })
    );

    if (formValidate) {
      const formLevelErrors = await formValidate(valuesRef.current);
      if (formLevelErrors) {
        for (const [k, msg] of Object.entries(formLevelErrors)) {
          if (msg && !(nextErrors as Record<string, string | undefined>)[k]) {
            (nextErrors as Record<string, string | undefined>)[k] = msg;
          }
        }
      }
    }

    const prevKeys = new Set(Object.keys(errorsRef.current));
    const nextKeys = new Set(Object.keys(nextErrors));
    const changedFields = new Set<string>();
    for (const k of prevKeys) {
      if (errorsRef.current[k] !== nextErrors[k]) changedFields.add(k);
    }
    for (const k of nextKeys) {
      if (errorsRef.current[k] !== nextErrors[k]) changedFields.add(k);
    }

    errorsRef.current = nextErrors;
    for (const k of changedFields) notifyField(k);
    notifyGlobal();

    return Object.values(nextErrors).every((e) => !e);
  }, [formValidate, notifyField, notifyGlobal]);

  const setFieldValue = useCallback(
    (
      name: string,
      value: unknown,
      options?: {
        shouldValidate?: boolean;
        shouldDirty?: boolean;
        shouldTouch?: boolean;
      }
    ) => {
      const nextValues = setByPath(valuesRef.current, name, value);
      if (!isControlled) {
        valuesRef.current = nextValues;
      }

      if (options?.shouldDirty !== false) {
        const initialVal = getByPath(resolvedInitial, name);
        dirtyRef.current = {
          ...dirtyRef.current,
          [name]: !Object.is(value, initialVal),
        };
      }

      if (options?.shouldTouch) {
        touchedRef.current = { ...touchedRef.current, [name]: true };
      }

      notifyField(name);
      notifyGlobal();
      onChange?.(nextValues);

      const shouldAutoValidate =
        options?.shouldValidate ??
        (submitCountRef.current > 0
          ? reValidateMode === "onChange" || mode === "all"
          : mode === "onChange" || mode === "all");

      if (shouldAutoValidate) {
        void validateField(name);
      }
    },
    [
      isControlled,
      resolvedInitial,
      notifyField,
      notifyGlobal,
      onChange,
      reValidateMode,
      mode,
      validateField,
    ]
  );

  const setFieldTouched = useCallback(
    (name: string) => {
      if (!touchedRef.current[name]) {
        touchedRef.current = { ...touchedRef.current, [name]: true };
        notifyField(name);
        notifyGlobal();
      }
      const shouldValidateOnBlur =
        submitCountRef.current > 0
          ? reValidateMode === "onBlur" || mode === "all"
          : mode === "onBlur" || mode === "all";
      if (shouldValidateOnBlur) {
        void validateField(name);
      }
    },
    [notifyField, notifyGlobal, reValidateMode, mode, validateField]
  );

  const setFieldError = useCallback(
    (name: string, message: string | undefined) => {
      if (message) {
        errorsRef.current = { ...errorsRef.current, [name]: message };
      } else {
        const copy = { ...errorsRef.current };
        delete copy[name];
        errorsRef.current = copy;
      }
      notifyField(name);
      notifyGlobal();
    },
    [notifyField, notifyGlobal]
  );

  const clearErrors = useCallback(
    (name?: string) => {
      if (name) {
        const copy = { ...errorsRef.current };
        delete copy[name];
        errorsRef.current = copy;
        notifyField(name);
      } else {
        const prevKeys = Object.keys(errorsRef.current);
        errorsRef.current = {};
        for (const k of prevKeys) notifyField(k);
      }
      notifyGlobal();
    },
    [notifyField, notifyGlobal]
  );

  const reset = useCallback(
    (nextValues?: Partial<TValues>) => {
      const target = {
        ...resolvedInitial,
        ...(nextValues ?? {}),
      } as TValues;
      if (!isControlled) {
        valuesRef.current = target;
      }
      errorsRef.current = {};
      touchedRef.current = {};
      dirtyRef.current = {};
      submitCountRef.current = 0;
      notifyAllFields();
      notifyGlobal();
      onReset?.(target);
    },
    [resolvedInitial, isControlled, notifyAllFields, notifyGlobal, onReset]
  );

  const focusFirstInvalid = useCallback(() => {
    if (!focusFirstError || typeof document === "undefined") return;
    for (const [name, reg] of fieldsRef.current.entries()) {
      if (errorsRef.current[name]) {
        const byId = document.getElementById(reg.controlId);
        if (byId && typeof byId.focus === "function") {
          byId.focus();
          return;
        }
        const byName = formElementRef.current?.querySelector<HTMLElement>(
          `[name="${name}"]`
        );
        if (byName && typeof byName.focus === "function") {
          byName.focus();
          return;
        }
      }
    }
  }, [focusFirstError]);

  const submit = useCallback(async () => {
    if (disabled || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    submitCountRef.current += 1;
    for (const [name] of fieldsRef.current) {
      touchedRef.current[name] = true;
    }
    notifyGlobal();

    try {
      const valid = await validateAll();
      if (!valid) {
        focusFirstInvalid();
        return;
      }
      await onSubmit?.(valuesRef.current);
      if (resetOnSubmit) {
        reset();
      }
    } finally {
      isSubmittingRef.current = false;
      notifyGlobal();
    }
  }, [
    disabled,
    validateAll,
    focusFirstInvalid,
    onSubmit,
    resetOnSubmit,
    reset,
    notifyGlobal,
  ]);

  const registerField = useCallback((field: RegisteredField) => {
    fieldsRef.current.set(field.name, field);
    return () => {
      const current = fieldsRef.current.get(field.name);
      if (current === field) {
        fieldsRef.current.delete(field.name);
      }
    };
  }, []);

  const subscribeField = useCallback(
    (name: string, listener: () => void) => {
      let set = fieldListenersRef.current.get(name);
      if (!set) {
        set = new Set();
        fieldListenersRef.current.set(name, set);
      }
      set.add(listener);
      return () => {
        set?.delete(listener);
        if (set?.size === 0) {
          fieldListenersRef.current.delete(name);
        }
      };
    },
    []
  );

  const subscribeGlobal = useCallback((listener: () => void) => {
    globalListenersRef.current.add(listener);
    return () => {
      globalListenersRef.current.delete(listener);
    };
  }, []);

  const store = useMemo<FormStore<TValues>>(
    () => ({
      getSnapshot: () => snapshotRef.current,
      getFieldValue: (name) => getByPath(valuesRef.current, name),
      getFieldError: (name) => errorsRef.current[name],
      isFieldTouched: (name) => Boolean(touchedRef.current[name]),
      isFieldDirty: (name) => Boolean(dirtyRef.current[name]),
      setFieldValue,
      setFieldTouched,
      setFieldError,
      clearErrors,
      validateField,
      validateAll,
      reset,
      submit,
      registerField,
      subscribeField,
      subscribeGlobal,
      layout,
      disabled,
    }),
    [
      setFieldValue,
      setFieldTouched,
      setFieldError,
      clearErrors,
      validateField,
      validateAll,
      reset,
      submit,
      registerField,
      subscribeField,
      subscribeGlobal,
      layout,
      disabled,
    ]
  );

  useImperativeHandle(
    forwardedRef,
    () => ({
      submit,
      reset,
      setValue: setFieldValue,
      getValue: (name) => getByPath(valuesRef.current, name),
      getValues: () => valuesRef.current,
      setError: setFieldError,
      clearErrors,
      validate: validateAll,
      validateField,
      getState: () => snapshotRef.current,
    }),
    [
      submit,
      reset,
      setFieldValue,
      setFieldError,
      clearErrors,
      validateAll,
      validateField,
    ]
  );

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submit();
  };

  const handleFormReset = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    reset();
  };

  const resolvedStyle = resolveStyleProps(
    styleProps,
    gap !== undefined ? { gap, ...style } : style
  );

  const renderConfiguredField = (field: FormFieldConfig<TValues>) => {
    if (field.hidden) return null;
    return (
      <FormField
        key={field.name}
        name={field.name}
        rules={field.rules}
        layout={field.layout}
        disabled={field.disabled}
        required={field.required}
        className={field.className}
        style={field.style}
      >
        {field.label !== undefined && (
          <FormLabel required={field.required}>{field.label}</FormLabel>
        )}
        <FormControl
          as={field.component}
          render={field.render}
          {...(field.componentProps ?? {})}
        />
        {field.description !== undefined && (
          <FormDescription>{field.description}</FormDescription>
        )}
        <FormMessage />
      </FormField>
    );
  };

  const hasDataDrivenFields =
    Boolean(fields?.length) || Boolean(sections?.length);

  return (
    <FormStoreContext.Provider value={store as unknown as FormStore}>
      <form
        ref={formElementRef}
        noValidate
        onSubmit={handleFormSubmit}
        onReset={handleFormReset}
        className={cn(
          formRootBaseClasses,
          formVariantGapClasses[variant],
          className
        )}
        style={resolvedStyle as CSSProperties}
        {...formRestProps}
      >
        {sections?.map((section: FormSectionConfig<TValues>, idx: number) => (
          <FormFieldset
            key={idx}
            legend={section.legend}
            disabled={section.disabled}
            className={section.className}
            style={section.style}
          >
            {section.fields.map(renderConfiguredField)}
          </FormFieldset>
        ))}
        {fields?.map(renderConfiguredField)}
        {children}
        {actions !== undefined ? (
          actions
        ) : hasDataDrivenFields && (showSubmit || showReset) ? (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {showSubmit && (
              <FormSubmit disableWhenInvalid={disableWhenInvalid}>
                {submitLabel}
              </FormSubmit>
            )}
            {showReset && (
              <Button type="button" variant="outline" onClick={() => reset()}>
                {resetLabel}
              </Button>
            )}
          </div>
        ) : null}
      </form>
    </FormStoreContext.Provider>
  );
}

function FormField<
  TValue = unknown,
  TValues extends FormValues = FormValues,
>({
  name,
  rules,
  layout: fieldLayout,
  disabled: fieldDisabled = false,
  required: fieldRequired,
  className,
  style,
  children,
}: FormFieldProps<TValue, TValues>) {
  const store = useFormContext<TValues>();
  const generatedId = useId();
  const baseId = `dewix-field-${generatedId}`;
  const controlId = `${baseId}-control`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;

  const [hasDescription, setHasDescription] = useState(false);
  const [hasMessage, setHasMessage] = useState(false);

  const isRequired = Boolean(fieldRequired ?? rules?.required);
  const isDisabled = store.disabled || fieldDisabled;
  const resolvedLayout = fieldLayout ?? store.layout;

  useEffect(() => {
    return store.registerField({
      name,
      rules: rules as never,
      controlId,
    });
  }, [store, name, rules, controlId]);

  const ctxValue = useMemo(
    () => ({
      name,
      controlId,
      descriptionId,
      messageId,
      labelId,
      required: isRequired,
      disabled: isDisabled,
      hasDescription,
      setHasDescription,
      hasMessage,
      setHasMessage,
    }),
    [
      name,
      controlId,
      descriptionId,
      messageId,
      labelId,
      isRequired,
      isDisabled,
      hasDescription,
      hasMessage,
    ]
  );

  return (
    <FormFieldContext.Provider value={ctxValue}>
      <div
        data-field={name}
        data-layout={resolvedLayout}
        className={cn(formFieldLayoutClasses[resolvedLayout], className)}
        style={style}
      >
        {children}
      </div>
    </FormFieldContext.Provider>
  );
}

function FormLabel({
  required: explicitRequired,
  className,
  children,
  ...rest
}: FormLabelProps) {
  const field = useFormFieldContext();
  const showRequired = explicitRequired ?? field.required;

  return (
    <label
      id={field.labelId}
      htmlFor={field.controlId}
      className={cn(formLabelClasses, className)}
      {...rest}
    >
      <span>{children}</span>
      {showRequired && (
        <span
          aria-hidden="true"
          className="text-[color:var(--dewix-color-danger,#dc2626)]"
        >
          *
        </span>
      )}
    </label>
  );
}

function FormControl<TAs extends ElementType = ElementType>({
  as: Component,
  valuePropName,
  children,
  ...restProps
}: FormControlProps<TAs>) {
  const store = useFormContext();
  const field = useFormFieldContext();

  const subscribe = useCallback(
    (listener: () => void) => store.subscribeField(field.name, listener),
    [store, field.name]
  );

  const fieldValue = useSyncExternalStore(
    subscribe,
    () => store.getFieldValue(field.name),
    () => store.getFieldValue(field.name)
  );
  const fieldError = useSyncExternalStore(
    subscribe,
    () => store.getFieldError(field.name),
    () => store.getFieldError(field.name)
  );

  const isCheckboxLike =
    valuePropName === "checked" ||
    (Component as unknown) === Switch ||
    ((Component as unknown) === Choice && restProps.type === "checkbox") ||
    restProps.type === "checkbox";

  const consumerOnChange = restProps.onChange as
    | ((...args: unknown[]) => void)
    | undefined;
  const consumerOnBlur = restProps.onBlur as (() => void) | undefined;
  const consumerDescribedBy = restProps["aria-describedby"] as string | undefined;

  const describedBy =
    [
      consumerDescribedBy,
      field.hasDescription ? field.descriptionId : null,
      field.hasMessage && fieldError ? field.messageId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleChange = (...args: unknown[]) => {
    const first = args[0];
    let nextVal: unknown = first;
    if (
      first &&
      typeof first === "object" &&
      "target" in first &&
      (first as { target: unknown }).target &&
      typeof (first as { target: { value?: unknown } }).target === "object"
    ) {
      const target = (first as {
        target: { type?: string; checked?: boolean; value?: unknown };
      }).target;
      nextVal = target.type === "checkbox" ? target.checked : target.value;
    }
    store.setFieldValue(field.name, nextVal);
    consumerOnChange?.(...args);
  };

  const handleBlur = () => {
    store.setFieldTouched(field.name);
    consumerOnBlur?.();
  };

  const controlProps: FormControlRenderProps = {
    id: field.controlId,
    name: field.name,
    value: fieldValue === undefined ? "" : fieldValue,
    ...(isCheckboxLike ? { checked: Boolean(fieldValue) } : {}),
    disabled: field.disabled || Boolean(restProps.disabled),
    required: field.required || Boolean(restProps.required),
    "aria-invalid": Boolean(fieldError) || undefined,
    "aria-required": field.required || undefined,
    "aria-describedby": describedBy,
    onChange: handleChange,
    onBlur: handleBlur,
  };

  if (typeof children === "function") {
    return <>{children({ ...controlProps, error: fieldError })}</>;
  }

  if (Component) {
    const mergedProps: Record<string, unknown> = {
      ...restProps,
      ...controlProps,
    };
    if (isCheckboxLike) {
      delete mergedProps.value;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const Comp = Component as any;
    return <Comp {...mergedProps} />;
  }

  if (isValidElement(children)) {
    const child = children as ReactElement<Record<string, unknown>>;
    const childProps = child.props ?? {};
    const mergedRef = mergeRefs(
      (child as unknown as { ref?: Ref<unknown> }).ref,
      restProps.ref as Ref<unknown> | undefined
    );
    return cloneElement(child, {
      ...controlProps,
      ...restProps,
      ref: mergedRef,
      onChange: (...args: unknown[]) => {
        handleChange(...args);
        (childProps.onChange as ((...a: unknown[]) => void) | undefined)?.(
          ...args
        );
      },
      onBlur: () => {
        handleBlur();
        (childProps.onBlur as (() => void) | undefined)?.();
      },
    });
  }

  return <>{children}</>;
}

function FormDescription({
  className,
  style,
  children,
}: FormDescriptionProps) {
  const field = useFormFieldContext();

  useEffect(() => {
    field.setHasDescription(true);
    return () => field.setHasDescription(false);
  }, [field]);

  return (
    <div
      id={field.descriptionId}
      className={cn(formDescriptionClasses, className)}
      style={style}
    >
      {children}
    </div>
  );
}

function FormMessage({
  variant = "error",
  className,
  style,
  children,
}: FormMessageProps) {
  const store = useFormContext();
  const field = useFormFieldContext();

  const subscribe = useCallback(
    (listener: () => void) => store.subscribeField(field.name, listener),
    [store, field.name]
  );

  const fieldError = useSyncExternalStore(
    subscribe,
    () => store.getFieldError(field.name),
    () => store.getFieldError(field.name)
  );

  const content = variant === "error" ? (fieldError ?? children) : children;

  useEffect(() => {
    field.setHasMessage(Boolean(content));
    return () => field.setHasMessage(false);
  }, [field, content]);

  if (!content) return null;

  return (
    <div
      id={field.messageId}
      role={variant === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        variant === "success"
          ? formSuccessMessageClasses
          : formErrorMessageClasses,
        className
      )}
      style={style}
    >
      {content}
    </div>
  );
}

function FormSubmit({
  disableWhenInvalid = false,
  disabled,
  loading,
  children = "Submit",
  ...rest
}: FormSubmitProps) {
  const store = useFormContext();

  const snapshot = useSyncExternalStore(
    store.subscribeGlobal,
    store.getSnapshot,
    store.getSnapshot
  );

  const isDisabled =
    store.disabled ||
    Boolean(disabled) ||
    snapshot.isSubmitting ||
    (disableWhenInvalid && !snapshot.isValid);

  return (
    <Button
      type="submit"
      loading={loading ?? snapshot.isSubmitting}
      disabled={isDisabled}
      {...rest}
    >
      {children}
    </Button>
  );
}

function FormFieldset({
  legend,
  disabled = false,
  className,
  style,
  children,
}: FormFieldsetProps) {
  const store = useFormContext();
  return (
    <fieldset
      disabled={store.disabled || disabled}
      className={cn(formFieldsetClasses, className)}
      style={style}
    >
      {legend && (
        <legend className="px-1 text-sm font-semibold text-[color:var(--dewix-color-text,#111827)]">
          {legend}
        </legend>
      )}
      {children}
    </fieldset>
  );
}

const ForwardedForm = forwardRef(FormRootInner) as <
  TValues extends FormValues = FormValues,
>(
  props: FormProps<TValues> & { ref?: Ref<FormRef<TValues>> }
) => ReactElement;

export const Form = ForwardedForm;
