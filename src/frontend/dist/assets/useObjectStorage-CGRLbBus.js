var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { a as createActor } from "./index-mo7HCV2X.js";
import { u as useActor } from "./useActor-n1qDWNDe.js";
class ExternalBlob {
  constructor(directURL, blob) {
    __publicField(this, "_blob");
    __publicField(this, "directURL");
    __publicField(this, "contentType");
    __publicField(this, "filename");
    __publicField(this, "onProgress");
    if (blob) {
      this._blob = blob;
    }
    this.directURL = directURL;
  }
  static fromURL(url) {
    return new ExternalBlob(url, null);
  }
  static fromBytes(blob, contentType, filename) {
    const url = URL.createObjectURL(new Blob([new Uint8Array(blob)], {
      type: (contentType == null ? void 0 : contentType.trim()) || "application/octet-stream"
    }));
    const externalBlob = new ExternalBlob(url, blob);
    if (contentType == null ? void 0 : contentType.trim()) {
      externalBlob.contentType = contentType.trim();
    }
    if (filename == null ? void 0 : filename.trim()) {
      externalBlob.filename = filename.trim();
    }
    return externalBlob;
  }
  async getBytes() {
    if (this._blob) {
      return this._blob;
    }
    const response = await fetch(this.directURL);
    const blob = await response.blob();
    this._blob = new Uint8Array(await blob.arrayBuffer());
    return this._blob;
  }
  getDirectURL() {
    return this.directURL;
  }
  withUploadProgress(onProgress) {
    this.onProgress = onProgress;
    return this;
  }
}
const MAX_BYTES = 100 * 1024;
function storageKeyToUint8Array(key) {
  if (key instanceof Uint8Array) return key;
  try {
    const parsed = JSON.parse(key);
    if (Array.isArray(parsed)) return new Uint8Array(parsed);
  } catch {
  }
  const parts = key.split(",").map((s) => Number(s.trim()));
  if (parts.length > 0 && parts.every((n) => !Number.isNaN(n))) {
    return new Uint8Array(parts);
  }
  throw new Error("Cannot parse imageStorageKey to Uint8Array");
}
function isValidImageUrl(value) {
  if (typeof value !== "string") return false;
  if (value.trim().length === 0) return false;
  if (value.startsWith("data:") && value.includes("application/octet-stream"))
    return false;
  if (value.startsWith("data:") && value.length < 200) return false;
  return value.startsWith("blob:") || value.startsWith("http://") || value.startsWith("https://") || value.startsWith("data:image/");
}
function useObjectStorage() {
  const { actor } = useActor(createActor);
  const uploadFile = async (file) => {
    if (file.size > MAX_BYTES) {
      throw new Error(
        `Image is too large (${(file.size / 1024).toFixed(1)} KB). Maximum allowed size is 100 KB.`
      );
    }
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const blob = ExternalBlob.fromBytes(bytes);
    if (!actor) {
      throw new Error("Not connected to backend");
    }
    const backendAny = actor;
    if (typeof backendAny._uploadFile !== "function") {
      throw new Error("_uploadFile not available on actor");
    }
    const hashKey = await backendAny._uploadFile(blob);
    return hashKey;
  };
  const getImageUrl = async (storageKey) => {
    if (!actor) return null;
    try {
      const hashBytes = storageKeyToUint8Array(storageKey);
      const backendAny = actor;
      if (typeof backendAny._downloadFile !== "function") return null;
      const externalBlob = await backendAny._downloadFile(hashBytes);
      try {
        const url = externalBlob.getDirectURL();
        if (typeof url !== "string") return null;
        if (!isValidImageUrl(url)) return null;
        return url;
      } catch {
        return null;
      }
    } catch {
      return null;
    }
  };
  const getDisplayUrl = (keyOrUrl) => {
    if (!keyOrUrl) return void 0;
    if (keyOrUrl.startsWith("http") || keyOrUrl.startsWith("blob:") || keyOrUrl.startsWith("data:")) {
      return keyOrUrl;
    }
    return keyOrUrl;
  };
  return { uploadFile, getImageUrl, getDisplayUrl };
}
export {
  isValidImageUrl as i,
  useObjectStorage as u
};
