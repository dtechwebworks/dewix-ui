import type { ReactNode } from "react";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import type { BoxStyleProps, ThemeProp } from "../../utils/types";

/** A pixel height, a fraction of the screen (0–1), or a percentage string. */
export type SheetHeight = number | `${number}%`;

export interface BottomSheetProps
  extends Omit<ViewProps, "style">,
    BoxStyleProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  header?: ReactNode;
  footer?: ReactNode;
  /** Fixed height. Omit both this and snapPoints to size to content. */
  height?: SheetHeight;
  snapPoints?: SheetHeight[];
  initialSnapIndex?: number;
  onSnapChange?: (index: number) => void;
  /** Wrap children in a ScrollView. Turn off when passing your own list. */
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
  dismissOnBackdrop?: boolean;
  showHandle?: boolean;
  /** Space under the content for the home indicator / navigation bar. */
  bottomInset?: number;
  theme?: ThemeProp;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}
