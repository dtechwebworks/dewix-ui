import { withTheme } from "../../theme/withTheme.js";
import { FileUpload as FileUploadBase } from "./FileUpload.js";
export const FileUpload = withTheme(FileUploadBase, "FileUpload");
export type {
  FileUploadItemState,
  FileUploadProps,
  FileUploadRenderFileContext,
  FileUploadSize,
  FileUploadStatus,
  FileUploadStyleProps,
  FileUploadVariant,
  RejectedFile,
  RejectedFileCode,
} from "./FileUpload.types.js";
