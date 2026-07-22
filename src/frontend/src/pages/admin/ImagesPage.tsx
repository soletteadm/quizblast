import { createActor } from "@/backend";
import type { ImageMeta } from "@/backend";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useObjectStorage } from "@/hooks/useObjectStorage";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImageOff, Images, Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function formatSize(bytes: bigint | undefined): string {
  if (bytes === undefined) return "— KB";
  const n = Number(bytes);
  if (n === 0) return "— KB";
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

interface DeleteTarget {
  questionnaireId: bigint;
  questionIndex: bigint;
  questionText: string;
}

/** Flat ImageMetaWithPreview shape returned by the updated listAllAccessibleImages endpoint. */
interface ImageMetaWithPreview {
  imageId: bigint;
  questionnaireId: bigint;
  questionnaireTitle: string;
  creatorNickname: string;
  questionIndex: bigint;
  questionText: string;
  storageKey: string;
  imageUrl: string;
  sizeBytes: bigint;
  mimeType: string;
  /** Always empty Blob for external-storage images. */
  previewBytes: Uint8Array;
  createdAt: bigint;
}

/** Detect which shape the endpoint returned and normalise to flat list. */
function normaliseFlatList(raw: unknown): ImageMetaFlat[] {
  if (!Array.isArray(raw)) return [];
  if (raw.length === 0) return [];
  const first = raw[0] as Record<string, unknown>;
  // Old grouped shape: { questionnaireId, images: [...] }
  if (Array.isArray(first.images)) {
    const groups = raw as Array<{
      questionnaireId: bigint;
      questionnaireTitle: string;
      creatorNickname: string;
      images: ImageMeta[];
    }>;
    return groups.flatMap((g) =>
      g.images.map((img) => ({
        imageId: undefined,
        questionnaireId: g.questionnaireId,
        questionnaireTitle: g.questionnaireTitle,
        creatorNickname: g.creatorNickname,
        questionIndex: img.questionIndex,
        questionText: img.questionText,
        storageKey: img.imageStorageKey,
        imageUrl: img.imageUrl,
        sizeBytes: img.fileSizeBytes,
      })),
    );
  }
  // New flat shape: ImageMetaWithPreview[]
  const flat = raw as ImageMetaWithPreview[];
  return flat.map((img) => ({
    imageId: img.imageId,
    questionnaireId: img.questionnaireId,
    questionnaireTitle: img.questionnaireTitle,
    creatorNickname: img.creatorNickname,
    questionIndex: img.questionIndex,
    questionText: img.questionText,
    storageKey: img.storageKey,
    imageUrl: img.imageUrl,
    sizeBytes: img.sizeBytes,
  }));
}

interface ImageMetaFlat {
  imageId?: bigint;
  questionnaireId: bigint;
  questionnaireTitle: string;
  creatorNickname: string;
  questionIndex: bigint;
  questionText: string;
  storageKey?: string;
  imageUrl?: string;
  sizeBytes?: bigint;
}

/** Per-image resolved blob URL state — keyed by "qId-qIdx" */
function useImageBlobUrl(
  storageKey: string | undefined,
  fallbackUrl: string | undefined,
): { src: string | null; loading: boolean } {
  const { getImageUrl } = useObjectStorage();
  const [src, setSrc] = useState<string | null>(fallbackUrl ?? null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!storageKey) {
      setSrc(fallbackUrl ?? null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getImageUrl(storageKey).then((url) => {
      if (!cancelled) {
        setSrc(url ?? fallbackUrl ?? null);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [storageKey, fallbackUrl, getImageUrl]);

  return { src, loading };
}

function ImageThumb({ img }: { img: ImageMetaFlat }) {
  const { src, loading } = useImageBlobUrl(img.storageKey, img.imageUrl);
  if (loading) {
    return (
      <div className="w-20 h-16 rounded-lg bg-muted/50 flex items-center justify-center border border-border">
        <Loader2 size={16} className="animate-spin text-muted-foreground" />
      </div>
    );
  }
  return (
    <div className="shrink-0 w-20 h-16 rounded-lg overflow-hidden bg-muted/50 flex items-center justify-center border border-border">
      {src ? (
        <img
          src={src}
          alt={img.questionText}
          className="max-h-16 w-full object-contain rounded-lg"
        />
      ) : (
        <ImageOff size={20} className="text-muted-foreground" />
      )}
    </div>
  );
}

export function ImagesPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const { data: flatImages = [], isLoading } = useQuery<ImageMetaFlat[]>({
    queryKey: ["image-library"],
    queryFn: async () => {
      if (!actor) return [];
      const actorAny = actor as unknown as {
        listAllAccessibleImages: () => Promise<unknown>;
      };
      const raw = await actorAny.listAllAccessibleImages();
      return normaliseFlatList(raw);
    },
    enabled: !!actor && !isFetching,
  });

  const deleteMutation = useMutation({
    mutationFn: async (target: DeleteTarget) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.deleteQuestionImage(
        target.questionnaireId,
        target.questionIndex,
      );
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["image-library"] });
      toast.success("Image deleted");
      setDeleteTarget(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete image");
      setDeleteTarget(null);
    },
  });

  // Sort flat list alphabetically by questionnaire title
  const sorted = [...flatImages].sort((a, b) =>
    a.questionnaireTitle.localeCompare(b.questionnaireTitle),
  );

  const totalImages = sorted.length;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Image Library
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage images stored in your questionnaires
          </p>
        </div>
        {!isLoading && totalImages > 0 && (
          <span className="shrink-0 text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-bold">
            {totalImages} image{totalImages !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4" data-ocid="images.loading_state">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-2xl p-4"
            >
              <div className="h-4 w-40 bg-muted animate-pulse rounded mb-3" />
              <div className="space-y-2">
                {[1, 2, 3].map((j) => (
                  <div
                    key={j}
                    className="h-16 bg-muted animate-pulse rounded-xl"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && totalImages === 0 && (
        <div
          className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-2xl bg-card/30"
          data-ocid="images.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Images size={32} className="text-primary" />
          </div>
          <h3 className="font-display font-bold text-lg text-foreground mb-1">
            No images found
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs">
            Questions with images will appear here. You can delete images
            without removing the question.
          </p>
        </div>
      )}

      {/* Flat image list */}
      {!isLoading && sorted.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border bg-muted/30">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Images size={15} className="text-primary" />
            </div>
            <p className="text-xs text-muted-foreground">
              Showing up to 100 most recent images across all questionnaires
            </p>
          </div>
          <div className="divide-y divide-border">
            {sorted.map((img, idx) => {
              const rowKey = `${img.questionnaireId}-${Number(img.questionIndex)}-${idx}`;
              return (
                <div
                  key={rowKey}
                  className="flex items-center gap-4 px-5 py-3 hover:bg-muted/20 transition-colors"
                  data-ocid={`images.item.${idx + 1}`}
                >
                  {/* Thumbnail */}
                  <ImageThumb img={img} />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {truncate(img.questionnaireTitle, 40)}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {truncate(img.questionText, 50)}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        Q{Number(img.questionIndex) + 1}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatSize(img.sizeBytes)}
                      </span>
                      {img.storageKey && (
                        <span className="text-xs text-muted-foreground/60 font-mono truncate max-w-[120px]">
                          {img.storageKey.slice(0, 16)}…
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        questionnaireId: img.questionnaireId,
                        questionIndex: img.questionIndex,
                        questionText: img.questionText,
                      })
                    }
                    className="shrink-0 flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-destructive/30 text-destructive font-medium hover:bg-destructive/10 transition-smooth"
                    aria-label="Delete image"
                    data-ocid={`images.delete_button.${idx + 1}`}
                  >
                    <Trash2 size={13} />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent data-ocid="images.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this image?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && (
                <>
                  The image on question{" "}
                  <span className="font-medium text-foreground">
                    &ldquo;{truncate(deleteTarget.questionText, 60)}&rdquo;
                  </span>{" "}
                  will be permanently removed. The question itself will remain.
                  This cannot be undone.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="images.cancel_button"
              disabled={deleteMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate(deleteTarget);
              }}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="images.confirm_button"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete image"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
