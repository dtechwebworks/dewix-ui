import { withTheme } from "../../theme/withTheme.js";
import { OTPInput as OTPInputBase } from "./OTPInput.js";
export const OTPInput = withTheme(OTPInputBase, "OTPInput");
export type {
  OTPInputAlign,
  OTPInputProps,
  OTPInputSize,
  OTPInputStyleProps,
  OTPInputType,
  OTPInputVariant,
} from "./OTPInput.types.js";
