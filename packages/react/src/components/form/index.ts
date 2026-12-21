import { withTheme } from "../../theme/withTheme.js";
import { Form as FormBase } from "./Form.js";
export const Form = withTheme(FormBase, "Form");
export { useFormContext } from "./Form.context.js";
export type {
  FieldRules,
  FormControlRenderProps,
  FormErrors,
  FormFieldConfig,
  FormLayout,
  FormProps,
  FormRef,
  FormSectionConfig,
  FormStateSnapshot,
  FormStyleProps,
  FormValidationMode,
  FormValues,
  FormVariant,
  ValidateFn,
} from "./Form.types.js";
