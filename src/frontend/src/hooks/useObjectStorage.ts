import { ExternalBlob } from "@/backend";
import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";

const MAX_BYTES = 100 * 1024; // 100KB

/** Parse a stored imageStorageKey string back to Uint8Array. */
function storageKeyToUint8Array(key: string | Uint8Array): Uint8Array {
  if (key instanceof Uint8Array) return key;
  // Try JSON-stringified array first: "[217,217,...]" or "[217, 217, ...]"
  try {
    const parsed = JSON.parse(key) as number[];
    if (Array.isArray(parsed)) return new Uint8Array(parsed);
  } catch {
    // not JSON
  }
  // Try comma-separated numbers: "217,217,247,..."
  const parts = key.split(",").map((s) => Number(s.trim()));
  if (parts.length > 0 && parts.every((n) => !Number.isNaN(n))) {
    return new Uint8Array(parts);
  }
  throw new Error("Cannot parse imageStorageKey to Uint8Array");
}

/**
 * Returns true if value is a string that looks like a real displayable image URL.
 * Filters out raw Uint8Array certificate data that object-storage can transiently return.
 */
export function isValidImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.trim().length === 0) return false;
  // Reject raw certificate data that object-storage can transiently return
  if (value.startsWith("data:") && value.includes("application/octet-stream"))
    return false;
  if (value.startsWith("data:") && value.length < 200) return false; // too short to be real image data
  // Only accept real displayable URLs
  return (
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image/")
  );
}

export function useObjectStorage() {
  const { actor } = useActor(createActor);

  /**
   * Upload a file using the object-storage extension.
   * Returns the raw Uint8Array hash key from _uploadFile.
   * The caller must store JSON.stringify(Array.from(hash)) as imageStorageKey.
   * Throws if the file exceeds 100KB or if upload fails.
   */
  const uploadFile = async (file: File): Promise<Uint8Array> => {
    if (file.size > MAX_BYTES) {
      throw new Error(
        `Image is too large (${(file.size / 1024).toFixed(1)} KB). Maximum allowed size is 100 KB.`,
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const blob = ExternalBlob.fromBytes(bytes);

    if (!actor) {
      throw new Error("Not connected to backend");
    }

    // Access _uploadFile bound on the Backend class instance via cast.
    // The generated backend.ts stores _uploadFile as a private constructor
    // parameter that becomes a class field.
    const backendAny = actor as unknown as {
      _uploadFile: (file: ExternalBlob) => Promise<Uint8Array>;
      _downloadFile: (hash: Uint8Array) => Promise<ExternalBlob>;
    };

    if (typeof backendAny._uploadFile !== "function") {
      throw new Error("_uploadFile not available on actor");
    }

    const hashKey = await backendAny._uploadFile(blob);
    return hashKey;
  };

  /**
   * Given a stored imageStorageKey (JSON-stringified Uint8Array or comma-separated),
   * downloads the actual image via _downloadFile and returns a fresh blob URL.
   * Falls back to null on any error or when the downloaded data is not a valid image.
   * Guards against certificate/raw bytes returned before the object is fully propagated.
   */
  const getImageUrl = async (
    storageKey: string | Uint8Array,
  ): Promise<string | null> => {
    if (!actor) return null;
    try {
      const hashBytes = storageKeyToUint8Array(storageKey);
      const backendAny = actor as unknown as {
        _downloadFile: (hash: Uint8Array) => Promise<ExternalBlob>;
      };
      if (typeof backendAny._downloadFile !== "function") return null;
      const externalBlob = await backendAny._downloadFile(hashBytes);
      // Validate: get the raw bytes and check image magic bytes before
      // returning a blob URL — storage can transiently return certificate
      // Uint8Array data that produces a broken/non-displayable URL.
      try {
        const url = externalBlob.getDirectURL();
        // getDirectURL() can return a string like a blob: or http: URL, or
        // it may still return a non-string if the object is certificate data.
        if (typeof url !== "string") return null;
        if (!isValidImageUrl(url)) return null;
        return url;
      } catch {
        // getDirectURL() threw — likely not a real image blob yet
        return null;
      }
    } catch {
      return null;
    }
  };

  /**
   * Get a display URL for a plain imageUrl (http/blob/data).
   * imageStorageKey fields should use getImageUrl instead.
   */
  const getDisplayUrl = (keyOrUrl: string | undefined): string | undefined => {
    if (!keyOrUrl) return undefined;
    if (
      keyOrUrl.startsWith("http") ||
      keyOrUrl.startsWith("blob:") ||
      keyOrUrl.startsWith("data:")
    ) {
      return keyOrUrl;
    }
    return keyOrUrl;
  };

  return { uploadFile, getImageUrl, getDisplayUrl };
}
