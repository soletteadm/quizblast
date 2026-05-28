import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, g as cn, u as ue } from "./index-DLYx28nW.js";
import { L as LoaderCircle } from "./loader-circle-BBlJzGWt.js";
import { X } from "./x-Cpg0n90x.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
];
const Image = createLucideIcon("image", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
      key: "4pj2yx"
    }
  ],
  ["path", { d: "M20 3v4", key: "1olli1" }],
  ["path", { d: "M22 5h-4", key: "1gvqau" }],
  ["path", { d: "M4 17v2", key: "vumght" }],
  ["path", { d: "M5 18H3", key: "zchphs" }]
];
const Sparkles = createLucideIcon("sparkles", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
];
const Upload = createLucideIcon("upload", __iconNode);
const MAX_SIZE_BYTES = 100 * 1024;
function QuestionImageUpload({
  imageUrl,
  imageStorageKey: _imageStorageKey,
  onUpload,
  onRemove,
  disabled = false,
  isUploading = false,
  index = 0,
  ocidPrefix = "image_upload"
}) {
  const fileInputRef = reactExports.useRef(null);
  const hasImage = !!imageUrl;
  const handleFileChange = async (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_SIZE_BYTES) {
      ue.error(
        `Image too large. Maximum size is 100KB. Your file is ${(file.size / 1024).toFixed(1)}KB.`
      );
      return;
    }
    await onUpload(file);
  };
  if (disabled) {
    if (hasImage) {
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "rounded-xl overflow-hidden border border-border bg-muted/30",
          "data-ocid": `${ocidPrefix}.image_container.${index + 1}`,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: imageUrl,
              alt: "Question visual",
              className: "max-w-full max-h-40 mx-auto block object-contain"
            }
          )
        }
      );
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 text-xs text-muted-foreground/50 py-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { size: 10 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "No image" })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", "data-ocid": `${ocidPrefix}.section.${index + 1}`, children: [
    hasImage ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative rounded-xl overflow-hidden border border-border bg-muted/30", children: [
      isUploading && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-background/70 flex items-center justify-center z-10 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 24, className: "animate-spin text-primary" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: imageUrl,
          alt: "Question visual",
          className: "max-w-full max-h-40 mx-auto block object-contain"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onRemove,
          disabled: isUploading,
          className: "absolute top-2 right-2 w-7 h-7 rounded-full bg-background/90 border border-border flex items-center justify-center text-muted-foreground hover:text-destructive transition-smooth disabled:opacity-50",
          "aria-label": "Remove image",
          "data-ocid": `${ocidPrefix}.remove_button.${index + 1}`,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 13 })
        }
      )
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => {
            var _a;
            return (_a = fileInputRef.current) == null ? void 0 : _a.click();
          },
          disabled: isUploading,
          className: cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-medium text-muted-foreground hover:text-foreground transition-smooth border border-border",
            isUploading && "opacity-60 cursor-wait"
          ),
          "data-ocid": `${ocidPrefix}.upload_button.${index + 1}`,
          children: [
            isUploading ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 12, className: "animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { size: 12 }),
            isUploading ? "Uploading…" : "Upload image"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 text-xs text-muted-foreground/50", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { size: 10 }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Max 100KB · PNG, JPG, WEBP, GIF" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        ref: fileInputRef,
        type: "file",
        accept: "image/jpeg,image/png,image/webp,image/gif",
        className: "sr-only",
        onChange: handleFileChange,
        "aria-label": "Upload question image",
        "data-ocid": `${ocidPrefix}.file_input.${index + 1}`
      }
    )
  ] });
}
export {
  QuestionImageUpload as Q,
  Sparkles as S
};
