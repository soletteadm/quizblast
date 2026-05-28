import { cn } from "@/lib/utils";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";

const MAX_SIZE_BYTES = 100 * 1024; // 100 KB

export interface QuestionImageUploadProps {
  imageUrl?: string;
  imageStorageKey?: string;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => void;
  disabled?: boolean;
  isUploading?: boolean;
  index?: number;
  ocidPrefix?: string;
}

export function QuestionImageUpload({
  imageUrl,
  imageStorageKey: _imageStorageKey,
  onUpload,
  onRemove,
  disabled = false,
  isUploading = false,
  index = 0,
  ocidPrefix = "image_upload",
}: QuestionImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasImage = !!imageUrl;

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
    if (hasImage) {
      return (
        <div
          className="rounded-xl overflow-hidden border border-border bg-muted/30"
          data-ocid={`${ocidPrefix}.image_container.${index + 1}`}
        >
          <img
            src={imageUrl}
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
      {hasImage ? (
        <div className="relative rounded-xl overflow-hidden border border-border bg-muted/30">
          {/* Spinner overlay while uploading */}
          {isUploading && (
            <div className="absolute inset-0 bg-background/70 flex items-center justify-center z-10 rounded-xl">
              <Loader2 size={24} className="animate-spin text-primary" />
            </div>
          )}
          <img
            src={imageUrl}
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
