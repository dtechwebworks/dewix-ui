import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Button } from "../button/Button.js";
import {
  formatFileSize,
  getFileKey,
  isImageFile,
  isPdfFile,
  validateIncomingFiles,
} from "./file-utils.js";
import {
  fileUploadAvatarSizeClasses,
  fileUploadErrorClasses,
  fileUploadHelperClasses,
  fileUploadItemClasses,
  fileUploadLabelClasses,
  fileUploadListClasses,
  fileUploadRootClasses,
  fileUploadSizeClasses,
  fileUploadVariantClasses,
  fileUploadZoneBaseClasses,
} from "./FileUpload.styles.js";
import type {
  FileUploadProps,
  RejectedFile,
} from "./FileUpload.types.js";

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("h-7 w-7 opacity-70", className)}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M12 16V4m0 0l-4 4m4-4l4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 17v1a2 2 0 002 2h12a2 2 0 002-2v-1"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FileBadgeIcon({ isPdf }: { isPdf: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--dewix-radius-sm,0.25rem)] text-[10px] font-bold uppercase",
        isPdf
          ? "bg-[color:color-mix(in_srgb,var(--dewix-color-danger,#dc2626)_15%,transparent)] text-[color:var(--dewix-color-danger,#dc2626)]"
          : "bg-[color:var(--dewix-color-surface,#f3f4f6)] text-[color:var(--dewix-color-text-muted,#6b7280)]"
      )}
    >
      {isPdf ? "PDF" : "FILE"}
    </div>
  );
}

function canUseObjectUrl(): boolean {
  return (
    typeof URL !== "undefined" &&
    typeof URL.createObjectURL === "function" &&
    typeof URL.revokeObjectURL === "function"
  );
}

export const FileUpload = forwardRef<HTMLDivElement, FileUploadProps>(
  function FileUpload(props, forwardedRef) {
    const {
      value: controlledValue,
      files: controlledFilesAlias,
      defaultValue = [],
      onChange,
      onReject,
      onRemove,
      onRetry,
      onCancel,
      uploadStates,
      multiple = false,
      accept,
      maxFiles,
      maxSize,
      minSize,
      allowDuplicates = false,
      validateFile,
      directory = false,
      variant = "dropzone",
      size = "md",
      label,
      helperText,
      error,
      name,
      required = false,
      disabled = false,
      readOnly = false,
      title,
      description,
      browseLabel = "Browse files",
      emptyText,
      showPreview = true,
      showFileList = true,
      clearable = true,
      renderFile,
      gap,
      dropzoneClassName,
      className,
      style,
      id: providedId,
      ...restProps
    } = props;

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-fileupload-${generatedId}`;
    const inputId = `${baseId}-input`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;

    const inputRef = useRef<HTMLInputElement | null>(null);
    const dragDepthRef = useRef(0);
    const [isDragActive, setIsDragActive] = useState(false);
    const [rejectedFiles, setRejectedFiles] = useState<RejectedFile[]>([]);
    const [liveAnnouncement, setLiveAnnouncement] = useState("");

    const externalFiles = controlledValue ?? controlledFilesAlias;
    const isControlled = externalFiles !== undefined;
    const [uncontrolledFiles, setUncontrolledFiles] = useState<File[]>(
      () => defaultValue
    );
    const selectedFiles = isControlled ? externalFiles : uncontrolledFiles;

    const hasError = Boolean(error) || rejectedFiles.length > 0;
    const errorMessage = typeof error === "boolean" ? undefined : error;

    // Manage object URLs cleanly without leaks (including StrictMode)
    const objectUrlMapRef = useRef<Map<File, string>>(new Map());
    const [previewUrls, setPreviewUrls] = useState<Map<File, string>>(
      () => new Map()
    );

    useEffect(() => {
      if (!showPreview || !canUseObjectUrl()) {
        // Revoke any existing URLs if preview disabled
        for (const url of objectUrlMapRef.current.values()) {
          URL.revokeObjectURL(url);
        }
        objectUrlMapRef.current.clear();
        setPreviewUrls(new Map());
        return;
      }

      const activeSet = new Set(selectedFiles);
      const map = objectUrlMapRef.current;

      // Revoke URLs for removed files
      for (const [file, url] of map.entries()) {
        if (!activeSet.has(file)) {
          URL.revokeObjectURL(url);
          map.delete(file);
        }
      }

      // Create URLs for newly added image files
      for (const file of selectedFiles) {
        if (isImageFile(file) && !map.has(file)) {
          map.set(file, URL.createObjectURL(file));
        }
      }

      setPreviewUrls(new Map(map));
    }, [selectedFiles, showPreview]);

    useEffect(() => {
      const map = objectUrlMapRef.current;
      return () => {
        if (canUseObjectUrl()) {
          for (const url of map.values()) {
            URL.revokeObjectURL(url);
          }
        }
        map.clear();
      };
    }, []);

    const acceptAttr = useMemo(
      () => (Array.isArray(accept) ? accept.join(",") : accept),
      [accept]
    );

    const commitFiles = useCallback(
      (nextFiles: File[]) => {
        if (!isControlled) {
          setUncontrolledFiles(nextFiles);
        }
        onChange?.(nextFiles);
      },
      [isControlled, onChange]
    );

    const processIncomingFiles = useCallback(
      (incomingList: FileList | File[] | null) => {
        if (disabled || readOnly || !incomingList) return;
        const incoming = Array.from(incomingList);
        if (incoming.length === 0) return;

        const { accepted, rejected } = validateIncomingFiles(
          incoming,
          selectedFiles,
          {
            accept,
            maxSize,
            minSize,
            maxFiles,
            multiple,
            allowDuplicates,
            validateFile,
          }
        );

        setRejectedFiles(rejected);
        if (rejected.length > 0) {
          onReject?.(rejected);
        }

        if (accepted.length > 0) {
          const next = multiple ? [...selectedFiles, ...accepted] : [accepted[0]!];
          commitFiles(next);
          setLiveAnnouncement(
            `${accepted.length} file${accepted.length > 1 ? "s" : ""} selected.`
          );
        } else if (rejected.length > 0) {
          setLiveAnnouncement(
            rejected[0]?.reason ?? "Selected file was rejected."
          );
        }
      },
      [
        disabled,
        readOnly,
        selectedFiles,
        accept,
        maxSize,
        minSize,
        maxFiles,
        multiple,
        allowDuplicates,
        validateFile,
        onReject,
        commitFiles,
      ]
    );

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      processIncomingFiles(e.target.files);
      // Reset input value so re-selecting the exact same file works
      e.target.value = "";
    };

    const openFileDialog = () => {
      if (disabled || readOnly) return;
      inputRef.current?.click();
    };

    const handleZoneKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (disabled || readOnly) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openFileDialog();
      }
    };

    const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled || readOnly) return;
      dragDepthRef.current += 1;
      setIsDragActive(true);
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled && !readOnly && e.dataTransfer) {
        e.dataTransfer.dropEffect = "copy";
      }
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled || readOnly) return;
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setIsDragActive(false);
      }
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      dragDepthRef.current = 0;
      setIsDragActive(false);
      if (disabled || readOnly) return;
      processIncomingFiles(e.dataTransfer?.files ?? null);
    };

    const handleRemoveFile = (file: File, index: number) => {
      if (disabled || readOnly) return;
      onRemove?.(file, index);
      const next = selectedFiles.filter((_, idx) => idx !== index);
      commitFiles(next);
      setRejectedFiles([]);
      setLiveAnnouncement(`Removed ${file.name}.`);
    };

    const handleClearAll = () => {
      if (disabled || readOnly) return;
      commitFiles([]);
      setRejectedFiles([]);
      setLiveAnnouncement("Cleared all selected files.");
    };

    const describedBy =
      [errorMessage ? errorId : null, !errorMessage && helperText ? helperId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const resolvedStyle = resolveStyleProps(
      styleProps,
      gap !== undefined ? { gap, ...style } : style
    );

    const avatarPreviewUrl =
      variant === "avatar" && selectedFiles[0]
        ? previewUrls.get(selectedFiles[0])
        : undefined;

    const directoryProps = directory
      ? ({ webkitdirectory: "", directory: "" } as Record<string, string>)
      : {};

    return (
      <div
        ref={forwardedRef}
        className={cn(fileUploadRootClasses, className)}
        style={resolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={inputId}
            className={fileUploadLabelClasses}
          >
            <span>{label}</span>
            {required && (
              <span
                aria-hidden="true"
                className="text-[color:var(--dewix-color-danger,#dc2626)]"
              >
                *
              </span>
            )}
          </label>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          name={name}
          accept={acceptAttr}
          multiple={multiple}
          disabled={disabled}
          required={required && selectedFiles.length === 0}
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={describedBy}
          aria-invalid={hasError || undefined}
          onChange={handleInputChange}
          className="sr-only"
          {...directoryProps}
        />

        {variant === "button" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size={size}
              disabled={disabled || readOnly}
              onClick={openFileDialog}
              className={dropzoneClassName}
            >
              {browseLabel}
            </Button>
            {description && (
              <span className={fileUploadHelperClasses}>{description}</span>
            )}
          </div>
        ) : (
          <div
            role="button"
            tabIndex={disabled || readOnly ? -1 : 0}
            aria-disabled={disabled || readOnly || undefined}
            aria-label={typeof title === "string" ? title : browseLabel}
            onClick={openFileDialog}
            onKeyDown={handleZoneKeyDown}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              fileUploadZoneBaseClasses,
              fileUploadVariantClasses[variant],
              variant === "avatar"
                ? fileUploadAvatarSizeClasses[size]
                : fileUploadSizeClasses[size],
              isDragActive &&
                "border-[color:var(--dewix-color-primary,#2563eb)] bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_10%,transparent)]",
              hasError && "border-[color:var(--dewix-color-danger,#dc2626)]",
              (disabled || readOnly) && "opacity-50 cursor-not-allowed",
              dropzoneClassName
            )}
          >
            {variant === "avatar" ? (
              avatarPreviewUrl ? (
                <img
                  src={avatarPreviewUrl}
                  alt={selectedFiles[0]?.name ?? "Selected avatar"}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1">
                  <UploadIcon className="h-5 w-5" />
                  <span className="text-[11px] font-medium">
                    {title ?? "Upload"}
                  </span>
                </div>
              )
            ) : variant === "compact" ? (
              <>
                <div className="flex items-center gap-2.5">
                  <UploadIcon className="h-5 w-5 shrink-0" />
                  <div>
                    <div className="font-medium text-[color:var(--dewix-color-text,#111827)]">
                      {title ?? "Drop files here or browse"}
                    </div>
                    {description && (
                      <div className={fileUploadHelperClasses}>{description}</div>
                    )}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={disabled || readOnly}
                  onClick={(e) => {
                    e.stopPropagation();
                    openFileDialog();
                  }}
                >
                  {browseLabel}
                </Button>
              </>
            ) : (
              <>
                <UploadIcon />
                <div className="font-medium text-[color:var(--dewix-color-text,#111827)]">
                  {isDragActive
                    ? "Drop files to upload"
                    : (title ?? "Drag and drop files here, or click to browse")}
                </div>
                {description && (
                  <div className={fileUploadHelperClasses}>{description}</div>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={disabled || readOnly}
                  onClick={(e) => {
                    e.stopPropagation();
                    openFileDialog();
                  }}
                >
                  {browseLabel}
                </Button>
              </>
            )}
          </div>
        )}

        {/* Selected File List */}
        {showFileList && selectedFiles.length > 0 && (
          <div className={fileUploadListClasses}>
            {selectedFiles.map((file, index) => {
              const key = getFileKey(file);
              const previewUrl = previewUrls.get(file);
              const itemState = uploadStates?.[key] ?? uploadStates?.[file.name];

              if (renderFile) {
                return (
                  <div key={`${key}-${index}`}>
                    {renderFile({
                      file,
                      index,
                      previewUrl,
                      uploadState: itemState,
                      onRemove: () => handleRemoveFile(file, index),
                      onRetry: onRetry ? () => onRetry(file, index) : undefined,
                      onCancel: onCancel ? () => onCancel(file, index) : undefined,
                    })}
                  </div>
                );
              }

              const progress = itemState?.progress ?? 0;

              return (
                <div key={`${key}-${index}`} className={fileUploadItemClasses}>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {showPreview &&
                      (previewUrl ? (
                        <img
                          src={previewUrl}
                          alt={file.name}
                          className="h-10 w-10 shrink-0 rounded-[var(--dewix-radius-sm,0.25rem)] object-cover border border-[color:var(--dewix-color-border,#e5e7eb)]"
                        />
                      ) : (
                        <FileBadgeIcon isPdf={isPdfFile(file)} />
                      ))}

                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-[color:var(--dewix-color-text,#111827)]">
                        {file.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]">
                        <span>{formatFileSize(file.size)}</span>
                        {file.type && <span>• {file.type}</span>}
                        {itemState?.status === "success" && (
                          <span className="font-medium text-[color:var(--dewix-color-success,#16a34a)]">
                            Uploaded
                          </span>
                        )}
                        {itemState?.status === "error" && (
                          <span className="font-medium text-[color:var(--dewix-color-danger,#dc2626)]">
                            {itemState.error ?? "Upload failed"}
                          </span>
                        )}
                      </div>

                      {itemState?.status === "uploading" && (
                        <div
                          role="progressbar"
                          aria-label={`Uploading ${file.name}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={progress}
                          className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[color:var(--dewix-color-surface,#e5e7eb)]"
                        >
                          <div
                            className="h-full bg-[color:var(--dewix-color-primary,#2563eb)] transition-all duration-150"
                            style={{
                              width: `${Math.min(100, Math.max(0, progress))}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {itemState?.status === "uploading" && onCancel && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => onCancel(file, index)}
                        aria-label={`Cancel upload of ${file.name}`}
                      >
                        Cancel
                      </Button>
                    )}
                    {itemState?.status === "error" && onRetry && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onRetry(file, index)}
                        aria-label={`Retry upload of ${file.name}`}
                      >
                        Retry
                      </Button>
                    )}
                    {!disabled && !readOnly && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveFile(file, index)}
                        aria-label={`Remove ${file.name}`}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}

            {clearable && multiple && selectedFiles.length > 1 && !disabled && !readOnly && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleClearAll}
                >
                  Clear all
                </Button>
              </div>
            )}
          </div>
        )}

        {selectedFiles.length === 0 && emptyText && (
          <div className={fileUploadHelperClasses}>{emptyText}</div>
        )}

        {/* Validation rejection errors */}
        {rejectedFiles.length > 0 && (
          <div role="alert" className={fileUploadErrorClasses}>
            {rejectedFiles.map((rej, idx) => (
              <div key={`${rej.file.name}-${idx}`}>
                {rej.file.name}: {rej.reason}
              </div>
            ))}
          </div>
        )}

        {errorMessage ? (
          <div id={errorId} role="alert" className={fileUploadErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={fileUploadHelperClasses}>
            {helperText}
          </div>
        ) : null}

        <span className="sr-only" aria-live="polite">
          {liveAnnouncement}
        </span>
      </div>
    );
  }
);
