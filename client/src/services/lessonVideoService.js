const TOKEN_STORAGE_KEY = "kiddo_key";

const RAW_API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api"
).replace(/\/+$/, "");

export const API_BASE_URL = RAW_API_BASE_URL.endsWith("/api")
  ? RAW_API_BASE_URL
  : `${RAW_API_BASE_URL}/api`;

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

export const MAX_VIDEO_SIZE_BYTES = 524288000; // 500 MB
export const CHUNK_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
export const LOCAL_UPLOAD_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes (>= 10 min)
export const MAX_CHUNK_RETRIES = 3;

export const ALLOWED_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
];

export const ALLOWED_VIDEO_EXTENSIONS = [".mp4", ".mov", ".webm"];

export function getAuthToken() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(TOKEN_STORAGE_KEY) || "";
}

export function formatVideoFileSize(bytes) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  const kb = num / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function getFileExtension(filename) {
  const str = String(filename || "").trim().toLowerCase();
  const idx = str.lastIndexOf(".");
  return idx >= 0 ? str.slice(idx) : "";
}

function inferMimeTypeFromExtension(ext) {
  if (ext === ".mp4") return "video/mp4";
  if (ext === ".mov") return "video/quicktime";
  if (ext === ".webm") return "video/webm";
  return "";
}

export function validateLessonVideoFile(file) {
  if (!file) {
    return { valid: false, error: "Please choose a video file to upload.", mimeType: "", extension: "" };
  }

  const ext = getFileExtension(file.name);
  const rawMime = String(file.type || "").trim().toLowerCase();
  const hasAllowedExt = ALLOWED_VIDEO_EXTENSIONS.includes(ext);
  const hasAllowedMime = rawMime ? ALLOWED_VIDEO_MIME_TYPES.includes(rawMime) : false;

  if (!hasAllowedExt || (rawMime && !hasAllowedMime)) {
    return {
      valid: false,
      error: "Only MP4, MOV, and WEBM video files are supported.",
      mimeType: rawMime,
      extension: ext,
    };
  }

  const size = Number(file.size) || 0;
  if (size <= 0) {
    return {
      valid: false,
      error: "The selected video file appears to be empty.",
      mimeType: rawMime || inferMimeTypeFromExtension(ext),
      extension: ext,
    };
  }

  if (size > MAX_VIDEO_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size (${formatVideoFileSize(size)}) exceeds the 500 MB limit.`,
      mimeType: rawMime || inferMimeTypeFromExtension(ext),
      extension: ext,
    };
  }

  return {
    valid: true,
    error: "",
    mimeType: rawMime || inferMimeTypeFromExtension(ext),
    extension: ext,
  };
}

export function resolvePlaybackUrl(url, provider) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/^(https?:|blob:|data:)/i.test(raw)) return raw;
  if (provider === "local" || raw.startsWith("/")) {
    const normalizedPath = raw.startsWith("/") ? raw : `/${raw}`;
    return `${BACKEND_ORIGIN}${normalizedPath}`;
  }
  return raw;
}

const MONGO_OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export function isPrivateLessonVideo(lesson, course = null) {
  if (!lesson) return false;
  if (lesson.isIntro) return false;

  const lessonId = String(lesson.id || lesson._id || "").trim();
  const introId = String(course?.introVideo?.id || course?.introVideo?._id || "").trim();
  if (!lessonId || lessonId === "intro" || (introId && lessonId === introId)) {
    return false;
  }

  return MONGO_OBJECT_ID_REGEX.test(lessonId);
}

function unwrapPayload(json) {
  if (!json || typeof json !== "object") return json;
  return json.data !== undefined ? json.data : json;
}

function createAbortError(message = "Upload cancelled.") {
  const err = new Error(message);
  err.name = "AbortError";
  return err;
}

function createUniqueUploadId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `kiddo_${crypto.randomUUID()}`;
  }
  return `kiddo_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function sleepWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(createAbortError());
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function requestProtectedJson(path, { method = "GET", body, signal } = {}) {
  const token = getAuthToken();
  const headers = {
    Accept: "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { message: text };
    }
  }

  if (!response.ok) {
    const err = new Error(
      parsed?.message || parsed?.error || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    err.payload = parsed;
    throw err;
  }

  return unwrapPayload(parsed);
}

function uploadFormDataWithProgress({
  url,
  method = "POST",
  formData,
  headers = {},
  signal,
  timeoutMs = 0,
  onProgress,
  onUploadTransferDone,
}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }

    const xhr = new XMLHttpRequest();
    let settled = false;

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener("abort", handleAbort);
      }
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };

    const handleAbort = () => {
      xhr.abort();
      fail(createAbortError());
    };

    if (signal) {
      signal.addEventListener("abort", handleAbort, { once: true });
    }

    xhr.open(method, url, true);
    if (timeoutMs > 0) {
      xhr.timeout = timeoutMs;
    }

    Object.entries(headers).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        xhr.setRequestHeader(key, String(value));
      }
    });

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(event.loaded, event.total);
      }
    };

    xhr.upload.onload = () => {
      onUploadTransferDone?.();
    };

    xhr.onerror = () => {
      fail(new Error("Network error occurred during video upload."));
    };

    xhr.ontimeout = () => {
      fail(new Error("Upload timed out. Please retry."));
    };

    xhr.onabort = () => {
      fail(createAbortError());
    };

    xhr.onload = () => {
      if (settled) return;
      settled = true;
      cleanup();

      let parsed = null;
      if (xhr.responseText) {
        try {
          parsed = JSON.parse(xhr.responseText);
        } catch {
          parsed = { message: xhr.responseText };
        }
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(unwrapPayload(parsed));
        return;
      }

      const err = new Error(
        parsed?.error?.message ||
          parsed?.message ||
          parsed?.error ||
          `Upload failed with status ${xhr.status}`
      );
      err.status = xhr.status;
      err.payload = parsed;
      reject(err);
    };

    xhr.send(formData);
  });
}

function buildCloudinaryChunkFormData(signedParams, fileOrChunk, fileName) {
  const formData = new FormData();
  const apiKey = signedParams.apiKey ?? signedParams.api_key;
  const publicId = signedParams.publicId ?? signedParams.public_id;
  const uploadType = signedParams.type || "authenticated";

  if (apiKey) formData.append("api_key", String(apiKey));
  if (signedParams.timestamp !== undefined && signedParams.timestamp !== null) {
    formData.append("timestamp", String(signedParams.timestamp));
  }
  if (signedParams.signature) formData.append("signature", String(signedParams.signature));
  if (signedParams.folder) formData.append("folder", String(signedParams.folder));
  if (publicId) formData.append("public_id", String(publicId));
  if (uploadType) formData.append("type", String(uploadType));

  if (fileName) {
    formData.append("file", fileOrChunk, fileName);
  } else {
    formData.append("file", fileOrChunk);
  }
  return formData;
}

async function uploadCloudinaryDirect({
  signedParams,
  file,
  signal,
  onProgress,
}) {
  const uploadUrl =
    signedParams.uploadUrl ||
    `https://api.cloudinary.com/v1_1/${signedParams.cloudName}/${signedParams.resourceType || "video"}/upload`;

  if (file.size <= CHUNK_SIZE_BYTES) {
    const formData = buildCloudinaryChunkFormData(signedParams, file, file.name);
    return uploadFormDataWithProgress({
      url: uploadUrl,
      method: "POST",
      formData,
      signal,
      timeoutMs: LOCAL_UPLOAD_TIMEOUT_MS,
      onProgress: (loaded, total) => {
        const pct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
        onProgress?.(pct);
      },
    });
  }

  const totalBytes = file.size;
  const uniqueUploadId = createUniqueUploadId();
  let start = 0;
  let lastResponse = null;

  while (start < totalBytes) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    const endExcl = Math.min(start + CHUNK_SIZE_BYTES, totalBytes);
    const chunk = file.slice(start, endExcl);
    const contentRange = `bytes ${start}-${endExcl - 1}/${totalBytes}`;
    const chunkBase = start;
    const chunkLength = endExcl - start;

    let attempt = 0;
    let uploadedChunk = false;

    while (!uploadedChunk) {
      try {
        const formData = buildCloudinaryChunkFormData(signedParams, chunk, file.name);
        lastResponse = await uploadFormDataWithProgress({
          url: uploadUrl,
          method: "POST",
          formData,
          headers: {
            "X-Unique-Upload-Id": uniqueUploadId,
            "Content-Range": contentRange,
          },
          signal,
          timeoutMs: LOCAL_UPLOAD_TIMEOUT_MS,
          onProgress: (loaded, total) => {
            const safeLoaded = total > 0 ? Math.min(chunkLength, Math.round((loaded / total) * chunkLength)) : 0;
            const overallPct = Math.min(100, Math.round(((chunkBase + safeLoaded) / totalBytes) * 100));
            onProgress?.(overallPct);
          },
        });
        uploadedChunk = true;
      } catch (err) {
        if (err?.name === "AbortError" || signal?.aborted) {
          throw createAbortError();
        }
        attempt += 1;
        if (attempt > MAX_CHUNK_RETRIES) {
          throw new Error(
            err?.message || `Chunk upload failed after ${MAX_CHUNK_RETRIES} retries.`,
            { cause: err }
          );
        }
        await sleepWithAbort(600 * attempt, signal);
      }
    }

    onProgress?.(Math.min(100, Math.round((endExcl / totalBytes) * 100)));
    start = endExcl;
  }

  return lastResponse;
}

export async function createVideoUploadSession(
  { lessonId, videoId, originalName, mimeType, size },
  { signal } = {}
) {
  const payload = {
    lessonId,
    originalName,
    mimeType,
    size,
  };
  if (videoId) {
    payload.videoId = videoId;
  }
  return requestProtectedJson("/instructor/videos/session", {
    method: "POST",
    body: payload,
    signal,
  });
}

export async function requestVideoUploadSignature(sessionId, { signal } = {}) {
  return requestProtectedJson("/instructor/videos/signature", {
    method: "POST",
    body: { sessionId },
    signal,
  });
}

export async function completeCloudinaryVideoUpload(
  { sessionId, heading, description, duration, order },
  { signal } = {}
) {
  return requestProtectedJson("/instructor/videos/complete", {
    method: "POST",
    body: {
      sessionId,
      heading,
      description,
      duration,
      order,
    },
    signal,
  });
}

export async function uploadLocalLessonVideo(
  { file, sessionId, heading, description, duration, order },
  { signal, onProgress, onUploadTransferDone } = {}
) {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append("video", file);
  formData.append("sessionId", String(sessionId));
  formData.append("heading", String(heading || "").trim());
  formData.append("description", String(description || "").trim());
  formData.append("duration", String(Number(duration) || 0));
  formData.append("order", String(Number(order) || 1));

  return uploadFormDataWithProgress({
    url: `${API_BASE_URL}/instructor/videos/local-upload`,
    method: "POST",
    formData,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    signal,
    timeoutMs: LOCAL_UPLOAD_TIMEOUT_MS,
    onProgress: (loaded, total) => {
      const pct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
      onProgress?.(pct);
    },
    onUploadTransferDone,
  });
}

export async function deleteInstructorVideo(videoId) {
  if (!videoId) {
    throw new Error("Video ID is required to delete a lesson video.");
  }
  return requestProtectedJson(`/instructor/videos/${encodeURIComponent(videoId)}`, {
    method: "DELETE",
  });
}

export async function uploadLessonVideoFlow({
  file,
  lessonId,
  videoId,
  heading,
  description,
  duration,
  order,
  signal,
  onStatusChange,
  onProgress,
}) {
  const validation = validateLessonVideoFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  onStatusChange?.("preparing");
  onProgress?.(0);

  const session = await createVideoUploadSession(
    {
      lessonId,
      videoId,
      originalName: file.name,
      mimeType: validation.mimeType,
      size: file.size,
    },
    { signal }
  );

  let savedVideo;

  if (session.provider === "cloudinary") {
    const signedParams = await requestVideoUploadSignature(session.sessionId, { signal });
    onStatusChange?.("uploading");

    await uploadCloudinaryDirect({
      signedParams,
      file,
      signal,
      onProgress,
    });

    onProgress?.(100);
    onStatusChange?.("processing");

    savedVideo = await completeCloudinaryVideoUpload(
      {
        sessionId: session.sessionId,
        heading: String(heading || "").trim(),
        description: String(description || "").trim(),
        duration: Number(duration) || 0,
        order: Number(order) || 1,
      },
      { signal }
    );
  } else if (session.provider === "local") {
    onStatusChange?.("uploading");
    savedVideo = await uploadLocalLessonVideo(
      {
        file,
        sessionId: session.sessionId,
        heading,
        description,
        duration,
        order,
      },
      {
        signal,
        onProgress,
        onUploadTransferDone: () => onStatusChange?.("processing"),
      }
    );
    onProgress?.(100);
  } else {
    throw new Error(`Unsupported video storage provider: ${session.provider || "unknown"}`);
  }

  onStatusChange?.("ready");
  return { session, video: savedVideo };
}

export async function fetchStudentVideoPlay(videoId, { signal } = {}) {
  if (!videoId) {
    throw new Error("Video ID is required for playback.");
  }
  const payload = await requestProtectedJson(
    `/student/videos/${encodeURIComponent(videoId)}/play`,
    {
      method: "GET",
      signal,
    }
  );
  return {
    ...payload,
    url: resolvePlaybackUrl(payload?.url, payload?.provider),
  };
}
