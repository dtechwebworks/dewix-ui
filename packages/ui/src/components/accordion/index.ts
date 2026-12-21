import { withTheme } from "../../theme/withTheme.js";
import { Accordion as AccordionBase } from "./Accordion.js";
export const Accordion = withTheme(AccordionBase, "Accordion");
export type {
  AccordionBaseProps,
  AccordionItemConfig,
  AccordionMultipleProps,
  AccordionProps,
  AccordionRadius,
  AccordionSingleProps,
  AccordionSize,
  AccordionType,
  AccordionVariant
} from "./Accordion.types.js";
