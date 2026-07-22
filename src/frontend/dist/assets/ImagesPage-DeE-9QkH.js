import { c as createLucideIcon, d as useQueryClient, r as reactExports, j as jsxRuntimeExports, I as Images, u as ue, a as createActor } from "./index-mo7HCV2X.js";
import { A as AlertDialog, a as AlertDialogContent, b as AlertDialogHeader, c as AlertDialogTitle, d as AlertDialogDescription, e as AlertDialogFooter, g as AlertDialogCancel, f as AlertDialogAction } from "./alert-dialog-DchnKsBv.js";
import { u as useObjectStorage } from "./useObjectStorage-CGRLbBus.js";
import { u as useActor, a as useQuery } from "./useActor-n1qDWNDe.js";
import { u as useMutation } from "./useMutation-C3urlTxH.js";
import { T as Trash2 } from "./trash-2-BhCQKpnP.js";
import { L as LoaderCircle } from "./loader-circle-BK7_HlC7.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "a6p6uj" }],
  ["path", { d: "M10.41 10.41a2 2 0 1 1-2.83-2.83", key: "1bzlo9" }],
  ["line", { x1: "13.5", x2: "6", y1: "13.5", y2: "21", key: "1q0aeu" }],
  ["line", { x1: "18", x2: "21", y1: "12", y2: "15", key: "5mozeu" }],
  [
    "path",
    {
      d: "M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59",
      key: "mmje98"
    }
  ],
  ["path", { d: "M21 15V5a2 2 0 0 0-2-2H9", key: "43el77" }]
];
const ImageOff = createLucideIcon("image-off", __iconNode);
function formatSize(bytes) {
  if (bytes === void 0) return "— KB";
  const n = Number(bytes);
  if (n === 0) return "— KB";
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}
function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}
function normaliseFlatList(raw) {
  if (!Array.isArray(raw)) return [];
  if (raw.length === 0) return [];
  const first = raw[0];
  if (Array.isArray(first.images)) {
    const groups = raw;
    return groups.flatMap(
      (g) => g.images.map((img) => ({
        imageId: void 0,
        questionnaireId: g.questionnaireId,
        questionnaireTitle: g.questionnaireTitle,
        creatorNickname: g.creatorNickname,
        questionIndex: img.questionIndex,
        questionText: img.questionText,
        storageKey: img.imageStorageKey,
        imageUrl: img.imageUrl,
        sizeBytes: img.fileSizeBytes
      }))
    );
  }
  const flat = raw;
  return flat.map((img) => ({
    imageId: img.imageId,
    questionnaireId: img.questionnaireId,
    questionnaireTitle: img.questionnaireTitle,
    creatorNickname: img.creatorNickname,
    questionIndex: img.questionIndex,
    questionText: img.questionText,
    storageKey: img.storageKey,
    imageUrl: img.imageUrl,
    sizeBytes: img.sizeBytes
  }));
}
function useImageBlobUrl(storageKey, fallbackUrl) {
  const { getImageUrl } = useObjectStorage();
  const [src, setSrc] = reactExports.useState(fallbackUrl ?? null);
  const [loading, setLoading] = reactExports.useState(false);
  reactExports.useEffect(() => {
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
function ImageThumb({ img }) {
  const { src, loading } = useImageBlobUrl(img.storageKey, img.imageUrl);
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-20 h-16 rounded-lg bg-muted/50 flex items-center justify-center border border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 16, className: "animate-spin text-muted-foreground" }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shrink-0 w-20 h-16 rounded-lg overflow-hidden bg-muted/50 flex items-center justify-center border border-border", children: src ? /* @__PURE__ */ jsxRuntimeExports.jsx(
    "img",
    {
      src,
      alt: img.questionText,
      className: "max-h-16 w-full object-contain rounded-lg"
    }
  ) : /* @__PURE__ */ jsxRuntimeExports.jsx(ImageOff, { size: 20, className: "text-muted-foreground" }) });
}
function ImagesPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = reactExports.useState(null);
  const { data: flatImages = [], isLoading } = useQuery({
    queryKey: ["image-library"],
    queryFn: async () => {
      if (!actor) return [];
      const actorAny = actor;
      const raw = await actorAny.listAllAccessibleImages();
      return normaliseFlatList(raw);
    },
    enabled: !!actor && !isFetching
  });
  const deleteMutation = useMutation({
    mutationFn: async (target) => {
      if (!actor) throw new Error("No actor");
      const result = await actor.deleteQuestionImage(
        target.questionnaireId,
        target.questionIndex
      );
      if (result.__kind__ === "err") throw new Error(result.err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["image-library"] });
      ue.success("Image deleted");
      setDeleteTarget(null);
    },
    onError: (err) => {
      ue.error(err.message || "Failed to delete image");
      setDeleteTarget(null);
    }
  });
  const sorted = [...flatImages].sort(
    (a, b) => a.questionnaireTitle.localeCompare(b.questionnaireTitle)
  );
  const totalImages = sorted.length;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 md:p-6 max-w-4xl mx-auto pb-24 md:pb-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-6 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-2xl font-display font-bold text-foreground", children: "Image Library" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-0.5", children: "Manage images stored in your questionnaires" })
      ] }),
      !isLoading && totalImages > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "shrink-0 text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-bold", children: [
        totalImages,
        " image",
        totalImages !== 1 ? "s" : ""
      ] })
    ] }),
    isLoading && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", "data-ocid": "images.loading_state", children: [1, 2].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "bg-card border border-border rounded-2xl p-4",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-4 w-40 bg-muted animate-pulse rounded mb-3" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: [1, 2, 3].map((j) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "h-16 bg-muted animate-pulse rounded-xl"
            },
            j
          )) })
        ]
      },
      i
    )) }),
    !isLoading && totalImages === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-2xl bg-card/30",
        "data-ocid": "images.empty_state",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Images, { size: 32, className: "text-primary" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-foreground mb-1", children: "No images found" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm max-w-xs", children: "Questions with images will appear here. You can delete images without removing the question." })
        ]
      }
    ),
    !isLoading && sorted.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-2xl overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 px-5 py-3.5 border-b border-border bg-muted/30", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Images, { size: 15, className: "text-primary" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Showing up to 100 most recent images across all questionnaires" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-border", children: sorted.map((img, idx) => {
        const rowKey = `${img.questionnaireId}-${Number(img.questionIndex)}-${idx}`;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex items-center gap-4 px-5 py-3 hover:bg-muted/20 transition-colors",
            "data-ocid": `images.item.${idx + 1}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ImageThumb, { img }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground truncate", children: truncate(img.questionnaireTitle, 40) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground truncate mt-0.5", children: truncate(img.questionText, 50) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mt-1 flex-wrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full", children: [
                    "Q",
                    Number(img.questionIndex) + 1
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: formatSize(img.sizeBytes) }),
                  img.storageKey && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground/60 font-mono truncate max-w-[120px]", children: [
                    img.storageKey.slice(0, 16),
                    "…"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setDeleteTarget({
                    questionnaireId: img.questionnaireId,
                    questionIndex: img.questionIndex,
                    questionText: img.questionText
                  }),
                  className: "shrink-0 flex items-center gap-1.5 text-xs h-8 px-3 rounded-lg border border-destructive/30 text-destructive font-medium hover:bg-destructive/10 transition-smooth",
                  "aria-label": "Delete image",
                  "data-ocid": `images.delete_button.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 13 }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Delete" })
                  ]
                }
              )
            ]
          },
          rowKey
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlertDialog,
      {
        open: deleteTarget !== null,
        onOpenChange: (open) => {
          if (!open) setDeleteTarget(null);
        },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { "data-ocid": "images.dialog", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTitle, { children: "Delete this image?" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogDescription, { children: deleteTarget && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              "The image on question",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-medium text-foreground", children: [
                "“",
                truncate(deleteTarget.questionText, 60),
                "”"
              ] }),
              " ",
              "will be permanently removed. The question itself will remain. This cannot be undone."
            ] }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              AlertDialogCancel,
              {
                "data-ocid": "images.cancel_button",
                disabled: deleteMutation.isPending,
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              AlertDialogAction,
              {
                onClick: () => {
                  if (deleteTarget) deleteMutation.mutate(deleteTarget);
                },
                disabled: deleteMutation.isPending,
                className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                "data-ocid": "images.confirm_button",
                children: deleteMutation.isPending ? "Deleting…" : "Delete image"
              }
            )
          ] })
        ] })
      }
    )
  ] });
}
export {
  ImagesPage
};
