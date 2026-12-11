import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { AlertCircle, Clock, Loader2, Lock, RefreshCw } from "lucide-react";
import { fetchStudentVideoPlay } from "../../services/lessonVideoService";

function LessonVideoPlayerContent({
  videoId,
  title = "",
  poster = "",
  className = "",
  videoRef,
  savedStoppedSeconds = 0,
  onLoadedMetadata,
  onTimeUpdate,
  onPauseOrSeek,
  onEnded,
}) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [playerState, setPlayerState] = useState({
    status: videoId ? "loading" : "error",
    errorCode: null,
    errorMessage: videoId ? "" : "No video available for this lesson.",
    playbackData: null,
  });

  const internalVideoRef = useRef(null);
  const appliedResumeRef = useRef(false);
  const autoRefreshAttemptedRef = useRef(false);
  const resumeAfterRefreshRef = useRef(null);

  useImperativeHandle(videoRef, () => internalVideoRef.current);

  useEffect(() => {
    if (!videoId) return undefined;

    const controller = new AbortController();
    let active = true;

    fetchStudentVideoPlay(videoId, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        if (!data?.url) {
          setPlayerState({
            status: "error",
            errorCode: 500,
            errorMessage: "Playback URL was not returned by the server.",
            playbackData: null,
          });
          return;
        }
        appliedResumeRef.current = false;
        setPlayerState({
          status: "ready",
          errorCode: null,
          errorMessage: "",
          playbackData: data,
        });
      })
      .catch((err) => {
        if (
          !active ||
          err?.name === "AbortError" ||
          controller.signal.aborted
        ) {
          return;
        }
        const statusCode = err?.status || 0;
        let defaultMessage = err?.message || "Unable to load lesson video.";

        if (statusCode === 401 || statusCode === 403) {
          defaultMessage =
            err?.message ||
            "Access denied. Please sign in and enroll in this course or chapter to watch.";
        } else if (statusCode === 409) {
          defaultMessage =
            err?.message ||
            "This lesson video is still processing and is not ready for playback yet.";
        }

        setPlayerState({
          status:
            statusCode === 401 || statusCode === 403
              ? "denied"
              : statusCode === 409
                ? "processing"
                : "error",
          errorCode: statusCode,
          errorMessage: defaultMessage,
          playbackData: null,
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [videoId, reloadNonce]);

  const handleRetry = () => {
    appliedResumeRef.current = false;
    autoRefreshAttemptedRef.current = false;
    setPlayerState({
      status: "loading",
      errorCode: null,
      errorMessage: "",
      playbackData: null,
    });
    setReloadNonce((n) => n + 1);
  };

  const handleVideoLoadedMetadata = (event) => {
    const el = event.currentTarget;
    const pendingRefresh = resumeAfterRefreshRef.current;

    if (
      pendingRefresh &&
      pendingRefresh.time > 0 &&
      Number.isFinite(el.duration) &&
      pendingRefresh.time < el.duration
    ) {
      el.currentTime = pendingRefresh.time;
      appliedResumeRef.current = true;
      autoRefreshAttemptedRef.current = false;
      resumeAfterRefreshRef.current = null;
      if (pendingRefresh.shouldPlay) {
        el.play?.().catch(() => {});
      }
    } else if (
      !appliedResumeRef.current &&
      savedStoppedSeconds > 1 &&
      Number.isFinite(el.duration) &&
      savedStoppedSeconds < el.duration - 1
    ) {
      el.currentTime = savedStoppedSeconds;
      appliedResumeRef.current = true;
    }
    onLoadedMetadata?.(event);
  };

  const handleVideoMediaError = () => {
    const el = internalVideoRef.current;
    const currentPos =
      el && Number.isFinite(el.currentTime) ? el.currentTime : 0;
    const wasPlaying = Boolean(el && !el.paused && !el.ended);

    const expiresAt = playerState.playbackData?.expiresAt;
    const isExpired =
      expiresAt &&
      Number.isFinite(Date.parse(expiresAt)) &&
      Date.parse(expiresAt) <= Date.now();

    // Automatically refresh expired or dropped stream URL once while preserving position
    if (!autoRefreshAttemptedRef.current && videoId) {
      autoRefreshAttemptedRef.current = true;
      resumeAfterRefreshRef.current = {
        time: currentPos,
        shouldPlay: wasPlaying,
      };
      setPlayerState({
        status: "loading",
        errorCode: null,
        errorMessage: "",
        playbackData: null,
      });
      setReloadNonce((n) => n + 1);
      return;
    }

    setPlayerState((prev) => ({
      ...prev,
      status: "error",
      errorCode: isExpired ? 410 : 0,
      errorMessage: isExpired
        ? "Your secure playback link expired. Click Retry to refresh the stream."
        : "Video stream failed or expired. Click Retry to request a fresh playback link.",
    }));
  };

  const { status, errorMessage, playbackData } = playerState;
  const resolvedHeading = playbackData?.heading || title;

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden rounded-2xl bg-[#0b1220] shadow-sm ${className}`}
    >
      {status === "loading" && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
          <Loader2 className="h-9 w-9 animate-spin text-[#ea580c]" />
          <div>
            <p className="text-[14px] font-bold text-white">
              Loading lesson video...
            </p>
            {resolvedHeading && (
              <p className="mt-1 text-[12px] text-slate-300">
                {resolvedHeading}
              </p>
            )}
          </div>
        </div>
      )}

      {status === "denied" && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <Lock className="h-6 w-6" />
          </div>
          <div className="max-w-md space-y-1">
            <p className="text-[15px] font-bold text-white">
              Video Access Restricted
            </p>
            <p className="text-[12.5px] leading-relaxed text-slate-300">
              {errorMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Check Access Again
          </button>
        </div>
      )}

      {status === "processing" && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
            <Clock className="h-6 w-6" />
          </div>
          <div className="max-w-md space-y-1">
            <p className="text-[15px] font-bold text-white">
              Video Still Processing
            </p>
            <p className="text-[12.5px] leading-relaxed text-slate-300">
              {errorMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-[#ea580c] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#dc4c05]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {status === "error" && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div className="max-w-md space-y-1">
            <p className="text-[15px] font-bold text-white">
              Playback Unavailable
            </p>
            <p className="text-[12.5px] leading-relaxed text-slate-300">
              {errorMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-[#ea580c] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#dc4c05]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {status === "ready" && playbackData?.url && (
        <video
          ref={internalVideoRef}
          key={playbackData.url}
          src={playbackData.url}
          poster={poster || undefined}
          controls
          controlsList="nodownload"
          disablePictureInPicture
          playsInline
          preload="metadata"
          onLoadedMetadata={handleVideoLoadedMetadata}
          onTimeUpdate={onTimeUpdate}
          onPause={onPauseOrSeek}
          onSeeked={onPauseOrSeek}
          onEnded={onEnded}
          onError={handleVideoMediaError}
          className="h-full w-full bg-black object-contain"
        />
      )}
    </div>
  );
}

export default function LessonVideoPlayer(props) {
  return <LessonVideoPlayerContent key={props.videoId || "empty"} {...props} />;
}
