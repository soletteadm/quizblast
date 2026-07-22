import { isValidImageUrl, useObjectStorage } from "@/hooks/useObjectStorage";
import { cn } from "@/lib/utils";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const MAX_SIZE_BYTES = 100 * 1024; // 100 KB

export interface QuestionImageUploadProps {
  imageUrl?: string;
  imageStorageKey?: string;
  /** Called with the File after 100KB validation passes. Caller handles upload + linkImageToQuestion. */
  onUpload: (file: File) => Promise<void>;
  onRemove: () => void;
  disabled?: boolean;
  isUploading?: boolean;
  index?: number;
  ocidPrefix?: string;
  /** If provided, the component calls linkImageToQuestion internally after upload succeeds.
   *  Requires questionnaireId and questionIndex to be set too. */
  questionnaireId?: bigint;
  questionIndex?: number;
  onLinkError?: (err: string) => void;
}

export function QuestionImageUpload({
  imageUrl,
  imageStorageKey,
  onUpload,
  onRemove,
  disabled = false,
  isUploading = false,
  index = 0,
  ocidPrefix = "image_upload",
}: QuestionImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { getImageUrl } = useObjectStorage();
  // Capture getImageUrl in a ref so the useEffect below doesn't need it as a
  // reactive dependency — getImageUrl has an unstable reference that would
  // otherwise cause infinite re-renders.
  const getImageUrlRef = useRef(getImageUrl);
  getImageUrlRef.current = getImageUrl;
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(undefined);
  const [isResolvingUrl, setIsResolvingUrl] = useState(false);
  // Track when the parent is actively uploading so we don't race and overwrite
  // the local blob preview with an undefined resolved URL.
  const isUploadingRef = useRef(isUploading);
  isUploadingRef.current = isUploading;

  // Resolve imageStorageKey → permanent storage URL.
  //
  // The parent may pass a local blob: URL as imageUrl while the upload is fresh
  // (so the image shows instantly). Once isUploading is false AND we have a
  // storageKey, we run our own cancellable retry loop to swap the blob for the
  // permanent storage URL.  If the parent already provides a real http/https/
  // data: URL we use it directly and skip resolution.
  //
  // Cancellation: returning from the effect cleanup sets `cancelled = true` so
  // a pending async loop is aborted immediately — this is what allows the
  // remove button to work correctly (removing clears imageStorageKey, the
  // effect re-runs, the old loop is cancelled).
  useEffect(() => {
    if (!imageStorageKey) {
      setResolvedUrl(undefined);
      setIsResolvingUrl(false);
      return;
    }
    // Parent is actively uploading — do NOT touch display state.
    // Effect will re-run when isUploading changes to false.
    if (isUploading) {
      return;
    }
    // Parent already resolved to a permanent URL — use it directly.
    if (imageUrl && !imageUrl.startsWith("blob:")) {
      setResolvedUrl(undefined);
      setIsResolvingUrl(false);
      return;
    }
    // Either no parent URL or parent URL is a temporary blob — resolve from
    // storage key.
    let cancelled = false;
    setResolvedUrl(undefined);
    setIsResolvingUrl(true);

    const MAX_RETRIES = 5;
    const RETRY_DELAYS_MS = [800, 1500, 2500, 4000, 6000];

    const tryResolve = async () => {
      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        if (cancelled) return;
        if (attempt > 1) {
          console.log(
            `[QuestionImageUpload] Retry ${attempt}/${MAX_RETRIES} resolving storage URL for key…`,
          );
          await new Promise<void>((res) =>
            setTimeout(res, RETRY_DELAYS_MS[attempt - 1]),
          );
        }
        if (cancelled) return;
        // Re-check upload ref before each attempt — parent may have started uploading
        if (isUploadingRef.current) {
          setIsResolvingUrl(false);
          return;
        }
        const url = await getImageUrlRef.current(imageStorageKey);
        if (cancelled) return;
        if (url && isValidImageUrl(url)) {
          console.log(
            `[QuestionImageUpload] Storage URL resolved on attempt ${attempt}:`,
            url,
          );
          setResolvedUrl(url);
          setIsResolvingUrl(false);
          return;
        }
      }
      // All retries exhausted
      console.warn(
        `[QuestionImageUpload] Could not resolve storage URL after ${MAX_RETRIES} attempts.`,
      );
      setIsResolvingUrl(false);
    };

    tryResolve();
    return () => {
      cancelled = true;
    };
  }, [imageStorageKey, imageUrl, isUploading]);

  // Prefer parent-provided imageUrl (may be a local blob or resolved storage
  // URL), then fall back to our own async-resolved URL.
  const displayUrl = imageUrl ?? resolvedUrl;
  const hasImage = !!displayUrl || isResolvingUrl;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > MAX_SIZE_BYTES) {
      toast.error(
        `Image too large. Maximum size is 100KB. Your file is ${(file.size / 1024).toFixed(1)}KB.`,
      );
      return;
    }

    await onUpload(file);
  };

  // Disabled / view-only mode
  if (disabled) {
    if (isResolvingUrl) {
      return (
        <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
          <Loader2 size={12} className="animate-spin" />
          <span>Loading image…</span>
        </div>
      );
    }
    if (displayUrl) {
      return (
        <div
          className="rounded-xl overflow-hidden border border-border bg-muted/30"
          data-ocid={`${ocidPrefix}.image_container.${index + 1}`}
        >
          <img
            src={displayUrl}
            alt="Question visual"
            className="max-w-full max-h-40 mx-auto block object-contain"
          />
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1 text-xs text-muted-foreground/50 py-1">
        <ImageIcon size={10} />
        <span>No image</span>
      </div>
    );
  }

  return (
    <div className="space-y-2" data-ocid={`${ocidPrefix}.section.${index + 1}`}>
      {isResolvingUrl && !displayUrl ? (
        <div className="flex items-center gap-2 py-2 text-xs text-muted-foreground">
          <Loader2 size={12} className="animate-spin" />
          <span>Loading image…</span>
        </div>
      ) : hasImage ? (
        <div className="relative rounded-xl overflow-hidden border border-border bg-muted/30">
          {/* Spinner overlay while uploading */}
          {isUploading && (
            <div className="absolute inset-0 bg-background/70 flex items-center justify-center z-10 rounded-xl">
              <Loader2 size={24} className="animate-spin text-primary" />
            </div>
          )}
          <img
            src={displayUrl}
            alt="Question visual"
            className="max-w-full max-h-40 mx-auto block object-contain"
          />
          <button
            type="button"
            onClick={onRemove}
            disabled={isUploading}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background/90 border border-border flex items-center justify-center text-muted-foreground hover:text-destructive transition-smooth disabled:opacity-50"
            aria-label="Remove image"
            data-ocid={`${ocidPrefix}.remove_button.${index + 1}`}
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-medium text-muted-foreground hover:text-foreground transition-smooth border border-border",
              isUploading && "opacity-60 cursor-wait",
            )}
            data-ocid={`${ocidPrefix}.upload_button.${index + 1}`}
          >
            {isUploading ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Upload size={12} />
            )}
            {isUploading ? "Uploading…" : "Upload image"}
          </button>
          <div className="flex items-center gap-1 text-xs text-muted-foreground/50">
            <ImageIcon size={10} />
            <span>Max 100KB · PNG, JPG, WEBP, GIF</span>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleFileChange}
        aria-label="Upload question image"
        data-ocid={`${ocidPrefix}.file_input.${index + 1}`}
      />
    </div>
  );
}
