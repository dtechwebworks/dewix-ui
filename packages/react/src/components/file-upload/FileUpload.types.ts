import type { ThemeInput } from "../../theme/resolve.js";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { DewixStyleProps } from "../../styles/styling.types.js";

export type FileUploadVariant =
  | "dropzone"
  | "compact"
  | "button"
  | "avatar"
  | "minimal";

export type FileUploadSize = "sm" | "md" | "lg";

export type FileUploadStatus = "idle" | "uploading" | "success" | "error";

export interface FileUploadItemState {
  status: FileUploadStatus;
  progress?: number;
  error?: string;
}

export type RejectedFileCode =
  | "type"
  | "max-size"
  | "min-size"
  | "max-files"
  | "duplicate"
  | "custom";

export interface RejectedFile {
  file: File;
  code: RejectedFileCode;
  reason: string;
}

export interface FileUploadRenderFileContext {
  file: File;
  index: number;
  previewUrl?: string;
  uploadState?: FileUploadItemState;
  onRemove: () => void;
  onRetry?: () => void;
  onCancel?: () => void;
}

export type FileUploadStyleProps = Pick<
  DewixStyleProps,
  | "color"
  | "background"
  | "borderColor"
  | "borderWidth"
  | "radius"
  | "padding"
  | "margin"
  | "width"
  | "height"
  | "minWidth"
  | "maxWidth"
  | "fontSize"
  | "fontWeight"
  | "shadow"
  | "opacity"
>;

export interface FileUploadProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      "color" | "onChange" | "defaultValue" | "title"
    >,
    FileUploadStyleProps {
  /** Theme for this component and its portaled overlays: a theme object, a registered name (`"light"`, `"dark"`, `"dewix"`), or `"system"`. Inherits the nearest scope when omitted. */
  theme?: ThemeInput;
  /** Controlled selected files (always File[]) */
  value?: File[];
  /** Alias for `value` */
  files?: File[];
  /** Uncontrolled initial files */
  defaultValue?: File[];
  /** Callback when selected files change (always passes File[]) */
  onChange?: (files: File[]) => void;
  /** Callback when one or more files are rejected by validation */
  onReject?: (rejected: RejectedFile[]) => void;
  /** Callback when a file is removed */
  onRemove?: (file: File, index: number) => void;
  /** Callback when user clicks retry on a failed file */
  onRetry?: (file: File, index: number) => void;
  /** Callback when user clicks cancel on an uploading file */
  onCancel?: (file: File, index: number) => void;

  /** External per-file upload progress/state keyed by file key (`${name}::${size}::${lastModified}::${type}`) or `file.name` */
  uploadStates?: Record<string, FileUploadItemState>;

  /** Allow selecting multiple files */
  multiple?: boolean;
  /** Accepted MIME types or extensions (e.g. "image/*,.pdf") */
  accept?: string | string[];
  /** Maximum number of files in multiple mode */
  maxFiles?: number;
  /** Maximum file size in bytes */
  maxSize?: number;
  /** Minimum file size in bytes */
  minSize?: number;
  /** Allow selecting duplicate files (default: false) */
  allowDuplicates?: boolean;
  /** Custom synchronous per-file validator returning an error message or null */
  validateFile?: (file: File, existingFiles: File[]) => string | null | undefined;
  /** Enable folder selection where supported by browser */
  directory?: boolean;

  /** Presentation variant */
  variant?: FileUploadVariant;
  /** Size preset */
  size?: FileUploadSize;

  /** Field label */
  label?: ReactNode;
  /** Helper text */
  helperText?: ReactNode;
  /** Error message or invalid boolean state */
  error?: boolean | ReactNode;
  /** Form field name */
  name?: string;
  /** Required indicator and aria-required */
  required?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Read-only state (prevents adding/removing files) */
  readOnly?: boolean;

  /** Dropzone title */
  title?: ReactNode;
  /** Dropzone description */
  description?: ReactNode;
  /** Browse button label */
  browseLabel?: string;
  /** Empty state message when no files are selected */
  emptyText?: ReactNode;

  /** Show image/PDF/generic thumbnails */
  showPreview?: boolean;
  /** Show selected file list */
  showFileList?: boolean;
  /** Show Clear All button when files are selected */
  clearable?: boolean;
  /** Custom renderer for each selected file row */
  renderFile?: (ctx: FileUploadRenderFileContext) => ReactNode;

  /** Gap between root sections */
  gap?: CSSProperties["gap"];
  /** Class name for the dropzone/trigger surface */
  dropzoneClassName?: string;
}
