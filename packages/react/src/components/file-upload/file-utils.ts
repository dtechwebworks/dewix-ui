import type { RejectedFile } from "./FileUpload.types.js";

export function getFileKey(file: File): string {
  return `${file.name}::${file.size}::${file.lastModified}::${file.type}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, idx);
  return `${idx === 0 ? value : value.toFixed(1)} ${units[idx]}`;
}

export function isImageFile(file: File): boolean {
  return typeof file.type === "string" && file.type.startsWith("image/");
}

export function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

export function matchesAccept(
  file: File,
  accept: string | string[] | undefined
): boolean {
  if (!accept) return true;
  const tokens = (Array.isArray(accept) ? accept : accept.split(","))
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  if (tokens.length === 0) return true;

  const fileType = (file.type || "").toLowerCase();
  const fileName = file.name.toLowerCase();

  return tokens.some((token) => {
    if (token === "*/*") return true;
    if (token.startsWith(".")) {
      return fileName.endsWith(token);
    }
    if (token.endsWith("/*")) {
      const prefix = token.slice(0, -1); // e.g. "image/"
      return fileType.startsWith(prefix);
    }
    return fileType === token;
  });
}

export interface ValidateFilesOptions {
  accept?: string | string[];
  maxSize?: number;
  minSize?: number;
  maxFiles?: number;
  multiple?: boolean;
  allowDuplicates?: boolean;
  validateFile?: (file: File, existingFiles: File[]) => string | null | undefined;
}

export function validateIncomingFiles(
  incoming: File[],
  existing: File[],
  options: ValidateFilesOptions
): { accepted: File[]; rejected: RejectedFile[] } {
  const accepted: File[] = [];
  const rejected: RejectedFile[] = [];

  const {
    accept,
    maxSize,
    minSize,
    maxFiles,
    multiple = false,
    allowDuplicates = false,
    validateFile,
  } = options;

  const existingKeys = new Set(existing.map(getFileKey));
  const baseCount = multiple ? existing.length : 0;

  for (const file of incoming) {
    if (!matchesAccept(file, accept)) {
      rejected.push({
        file,
        code: "type",
        reason: `File type "${file.type || file.name}" is not accepted.`,
      });
      continue;
    }

    if (typeof minSize === "number" && file.size < minSize) {
      rejected.push({
        file,
        code: "min-size",
        reason: `File is smaller than minimum size (${formatFileSize(minSize)}).`,
      });
      continue;
    }

    if (typeof maxSize === "number" && file.size > maxSize) {
      rejected.push({
        file,
        code: "max-size",
        reason: `File exceeds maximum size (${formatFileSize(maxSize)}).`,
      });
      continue;
    }

    const key = getFileKey(file);
    if (
      !allowDuplicates &&
      multiple &&
      (existingKeys.has(key) || accepted.some((f) => getFileKey(f) === key))
    ) {
      rejected.push({
        file,
        code: "duplicate",
        reason: `File "${file.name}" is already selected.`,
      });
      continue;
    }

    if (validateFile) {
      const customErr = validateFile(file, [...existing, ...accepted]);
      if (customErr) {
        rejected.push({
          file,
          code: "custom",
          reason: customErr,
        });
        continue;
      }
    }

    if (
      multiple &&
      typeof maxFiles === "number" &&
      baseCount + accepted.length >= maxFiles
    ) {
      rejected.push({
        file,
        code: "max-files",
        reason: `Maximum of ${maxFiles} file(s) allowed.`,
      });
      continue;
    }

    if (!multiple && accepted.length >= 1) {
      rejected.push({
        file,
        code: "max-files",
        reason: "Only one file can be selected.",
      });
      continue;
    }

    accepted.push(file);
  }

  return { accepted, rejected };
}
