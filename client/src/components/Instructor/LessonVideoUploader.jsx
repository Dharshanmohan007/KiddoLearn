import { useImperativeHandle, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileVideo,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  MAX_VIDEO_SIZE_BYTES,
  deleteInstructorVideo,
  formatVideoFileSize,
  uploadLessonVideoFlow,
  validateLessonVideoFile,
} from "../../services/lessonVideoService";

const STATUS_BADGE_STYLES = {
  preparing: "border-amber-200 bg-amber-50 text-amber-700",
  uploading: "border-orange-200 bg-orange-50 text-[#ea580c]",
  processing: "border-indigo-200 bg-indigo-50 text-indigo-700",
  ready: "border-emerald-200 bg-emerald-50 text-emerald-700",
  error: "border-rose-200 bg-rose-50 text-rose-700",
};

const STATUS_DESCRIPTIONS = {
  preparing: "Creating secure upload session...",
  uploading: "Uploading video file...",
  processing: "Finalizing & verifying video...",
  ready: "Video uploaded and ready for playback.",
  error: "Upload did not complete.",
};

export default function LessonVideoUploader({
  lessonId,
  videoId = null,
  existingVideo = null,
  metadata = {},
  onValidateMetadata,
  onDurationDetected,
  onUploadingChange,
  onUploadComplete,
  onDeleteComplete,
  uploaderRef,
  disabled = false,
}) {
  const hasExisting = Boolean(
    existingVideo?.id && existingVideo?.hasUploadedVideo !== false
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [invalidFileInfo, setInvalidFileInfo] = useState(null);
  const [status, setStatus] = useState(hasExisting ? "ready" : "idle");
  const [progress, setProgress] = useState(hasExisting ? 100 : 0);
  const [errorMessage, setErrorMessage] = useState("");
  const [uploadedVideo, setUploadedVideo] = useState(
    hasExisting ? existingVideo : null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const inFlightRef = useRef(false);

  const isBusy =
    status === "preparing" ||
    status === "uploading" ||
    status === "processing" ||
    isDeleting;

  const detectLocalVideoDuration = (file) => {
    if (!onDurationDetected || typeof document === "undefined") return;
    try {
      const objectUrl = URL.createObjectURL(file);
      const videoEl = document.createElement("video");
      videoEl.preload = "metadata";
      videoEl.src = objectUrl;
      videoEl.onloadedmetadata = () => {
        if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
          onDurationDetected(Math.round(videoEl.duration));
        }
        URL.revokeObjectURL(objectUrl);
      };
      videoEl.onerror = () => {
        URL.revokeObjectURL(objectUrl);
      };
    } catch {
      // Ignore metadata inspection failures; instructors can enter duration manually.
    }
  };

  const handleFilePicked = (file) => {
    if (!file || inFlightRef.current || isBusy || disabled) return;

    const validation = validateLessonVideoFile(file);
    if (!validation.valid) {
      setSelectedFile(null);
      setInvalidFileInfo({ name: file.name, size: file.size });
      setProgress(0);
      setStatus("error");
      setErrorMessage(validation.error);
      toast.error(validation.error);
      return;
    }

    setInvalidFileInfo(null);
    setSelectedFile(file);
    setProgress(0);
    setStatus("idle");
    setErrorMessage("");
    detectLocalVideoDuration(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) {
      handleFilePicked(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (inFlightRef.current || isBusy || disabled) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFilePicked(file);
    }
  };

  const handleCancelUpload = () => {
    if (!abortControllerRef.current) return;
    abortControllerRef.current.abort();
  };

  const runUpload = async (overrideMetadata = null) => {
    if (inFlightRef.current || isDeleting || disabled) {
      return null;
    }

    if (!lessonId) {
      const msg = "Please save or select a valid chapter before uploading a video.";
      setStatus("error");
      setErrorMessage(msg);
      toast.error(msg);
      return null;
    }

    if (!selectedFile) {
      const msg = "Please choose an MP4, MOV, or WEBM video file first.";
      setStatus("error");
      setErrorMessage(msg);
      toast.error(msg);
      return null;
    }

    const validation = validateLessonVideoFile(selectedFile);
    if (!validation.valid) {
      setStatus("error");
      setErrorMessage(validation.error);
      toast.error(validation.error);
      return null;
    }

    if (typeof onValidateMetadata === "function") {
      const metadataError = onValidateMetadata();
      if (metadataError) {
        setErrorMessage(metadataError);
        toast.error(metadataError);
        return null;
      }
    }

    const meta = overrideMetadata || metadata || {};
    const controller = new AbortController();
    abortControllerRef.current = controller;
    inFlightRef.current = true;
    onUploadingChange?.(true);

    setErrorMessage("");
    setProgress(0);
    setStatus("preparing");

    try {
      const replaceVideoId =
        uploadedVideo?.id || existingVideo?.id || videoId || undefined;
      const result = await uploadLessonVideoFlow({
        file: selectedFile,
        lessonId,
        videoId: replaceVideoId,
        heading: meta.heading,
        description: meta.description,
        duration: meta.duration,
        order: meta.order,
        signal: controller.signal,
        onStatusChange: (nextStatus) => {
          setStatus(nextStatus);
        },
        onProgress: (pct) => {
          setProgress(pct);
        },
      });

      const saved = result?.video || {
        id: replaceVideoId,
        heading: meta.heading,
        videoName: selectedFile.name,
        fileSize: selectedFile.size,
      };
      setUploadedVideo(saved);
      setSelectedFile(null);
      setInvalidFileInfo(null);
      setProgress(100);
      setStatus("ready");
      setErrorMessage("");
      toast.success("Lesson video uploaded successfully.");
      onUploadComplete?.(result);
      return result;
    } catch (err) {
      if (err?.name === "AbortError" || controller.signal.aborted) {
        setStatus("error");
        setErrorMessage("Upload cancelled. Click Retry to upload again or Replace to choose another video.");
        toast.info("Video upload cancelled.");
      } else {
        const msg = err?.message || "Failed to upload lesson video.";
        setStatus("error");
        setErrorMessage(msg);
        toast.error(msg);
      }
      return null;
    } finally {
      abortControllerRef.current = null;
      inFlightRef.current = false;
      onUploadingChange?.(false);
    }
  };

  const handleDeleteExistingVideo = async () => {
    const targetId = uploadedVideo?.id || existingVideo?.id;
    if (!targetId || inFlightRef.current || isBusy || disabled) return;

    setIsDeleting(true);
    setErrorMessage("");
    try {
      await deleteInstructorVideo(targetId);
      setUploadedVideo(null);
      setSelectedFile(null);
      setInvalidFileInfo(null);
      setProgress(0);
      setStatus("idle");
      toast.success("Lesson video deleted.");
      onDeleteComplete?.(targetId);
    } catch (err) {
      const msg = err?.message || "Failed to delete lesson video.";
      setStatus("error");
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDiscardReplacement = () => {
    if (inFlightRef.current || isBusy || disabled) return;
    setSelectedFile(null);
    setInvalidFileInfo(null);
    setProgress(uploadedVideo?.id || existingVideo?.id ? 100 : 0);
    setStatus(uploadedVideo?.id || existingVideo?.id ? "ready" : "idle");
    setErrorMessage("");
  };

  useImperativeHandle(
    uploaderRef,
    () => ({
      startUpload: (overrideMetadata) => runUpload(overrideMetadata),
      hasPendingFile: () => Boolean(selectedFile),
      isBusy: () => Boolean(inFlightRef.current || isDeleting),
      getStatus: () => status,
    })
  );

  const displayName =
    selectedFile?.name ||
    invalidFileInfo?.name ||
    uploadedVideo?.videoName ||
    uploadedVideo?.title ||
    uploadedVideo?.heading ||
    "";
  const displaySize =
    selectedFile?.size || invalidFileInfo?.size || uploadedVideo?.fileSize || 0;
  const activeVideoId = uploadedVideo?.id || existingVideo?.id;
  const isActiveUpload =
    status === "preparing" || status === "uploading" || status === "processing";

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[12px] font-bold text-[#111827]">
            Private Lesson Video
          </p>
          <p className="text-[11px] font-medium text-slate-500">
            MP4, MOV, or WEBM up to {formatVideoFileSize(MAX_VIDEO_SIZE_BYTES)}
          </p>
        </div>

        {status !== "idle" && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
              STATUS_BADGE_STYLES[status] || "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {isActiveUpload && <Loader2 className="h-3 w-3 animate-spin" />}
            {status === "ready" && <CheckCircle2 className="h-3 w-3" />}
            {status === "error" && <AlertCircle className="h-3 w-3" />}
            {status}
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
        onChange={handleFileInputChange}
        disabled={isBusy || disabled}
        className="hidden"
      />

      {/* Empty Dropzone (no file staged and no active video) */}
      {!selectedFile && !invalidFileInfo && !activeVideoId && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => !isBusy && !disabled && fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white p-5 text-center transition ${
            isBusy || disabled
              ? "cursor-not-allowed opacity-60"
              : "hover:border-[#ea580c]/60 hover:bg-orange-50/30"
          }`}
        >
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#ea580c]">
            <Upload className="h-4 w-4" />
          </div>
          <p className="text-[13px] font-semibold text-slate-700">
            Click to choose or drag lesson video here
          </p>
          <p className="mt-1 text-[11px] font-medium text-slate-400">
            Supports MP4, MOV, WEBM · Max 500 MB · Chunked upload for large files
          </p>
        </div>
      )}

      {/* Selected / Active / Uploaded File Card */}
      {(selectedFile || invalidFileInfo || activeVideoId) && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ea580c]">
                <FileVideo className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-[#111827]">
                  {displayName || "Uploaded lesson video"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                  {displaySize > 0 ? formatVideoFileSize(displaySize) : "Private stream ready"}
                  {status !== "idle" && STATUS_DESCRIPTIONS[status]
                    ? ` · ${STATUS_DESCRIPTIONS[status]}`
                    : selectedFile
                    ? " · Ready to upload"
                    : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Upload Progress Bar (0%–100%) */}
          {(isActiveUpload || status === "ready" || (selectedFile && progress > 0)) && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                <span>
                  {status === "preparing"
                    ? "Preparing session..."
                    : status === "processing"
                    ? "Processing video..."
                    : status === "ready"
                    ? "Upload complete"
                    : "Uploading"}
                </span>
                <span>{Math.min(100, Math.max(0, Math.round(progress)))}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    status === "ready"
                      ? "bg-emerald-500"
                      : status === "processing"
                      ? "bg-indigo-500"
                      : "bg-[#ea580c]"
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Banner */}
          {status === "error" && errorMessage && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {/* Upload Now button when a valid file is staged */}
            {selectedFile && !isActiveUpload && status !== "error" && (
              <button
                type="button"
                onClick={() => runUpload()}
                disabled={isBusy || disabled}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ea580c] px-3.5 py-1.5 text-[12px] font-bold text-white shadow-sm transition hover:bg-[#dc4c05] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Video
              </button>
            )}

            {/* Cancel during upload */}
            {isActiveUpload && (
              <button
                type="button"
                onClick={handleCancelUpload}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[12px] font-bold text-rose-700 transition hover:bg-rose-100"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            )}

            {/* Retry on failed/cancelled valid file */}
            {status === "error" && selectedFile && !isActiveUpload && (
              <button
                type="button"
                onClick={() => runUpload()}
                disabled={isBusy || disabled}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ea580c] px-3.5 py-1.5 text-[12px] font-bold text-white transition hover:bg-[#dc4c05] disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            )}

            {/* Replace button */}
            {!isActiveUpload && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isBusy || disabled}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Replace
              </button>
            )}

            {/* Discard staged replacement when an existing video is already saved */}
            {selectedFile && activeVideoId && !isActiveUpload && (
              <button
                type="button"
                onClick={handleDiscardReplacement}
                disabled={isBusy || disabled}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X className="h-3.5 w-3.5" />
                Keep Existing
              </button>
            )}

            {/* Delete button for existing uploaded video */}
            {activeVideoId && !isActiveUpload && (
              <button
                type="button"
                onClick={handleDeleteExistingVideo}
                disabled={isBusy || disabled}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
