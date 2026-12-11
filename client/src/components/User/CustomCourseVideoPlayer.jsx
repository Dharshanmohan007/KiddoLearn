import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Captions,
  Clock,
  Maximize2,
  Minimize2,
  Pause,
  PauseCircle,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  createDemoAudioSynth,
  getDemoLessonScript,
  renderDemoVideoFrame,
} from "../../utils/demoLessonEngine";

const formatClock = (seconds = 0) => {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

/**
 * Custom interactive course video player supporting both real uploaded video files
 * (blob:/http MP4s) AND KiddoLearn's built-in animated demo lesson player with audio.
 * Includes Play/Pause, Sound/Volume, Mute, Captions (CC), Full View fullscreen,
 * orange scrubber timeline, and stopped-timestamp persistence.
 */
export default function CustomCourseVideoPlayer(props) {
  return (
    <CustomCourseVideoPlayerInner
      key={`${props.courseId}-${props.lesson?.id || "default"}`}
      {...props}
    />
  );
}

function CustomCourseVideoPlayerInner({
  course,
  courseId,
  lesson,
  videoUrl,
  poster,
  videoRef: externalVideoRef,
  savedStoppedSeconds = 0,
  lastWatchedWhen = "",
  onLoadedMetadata,
  onTimeUpdate,
  onPauseOrSeek,
  onEnded,
  onRestartLesson,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const nativeVideoRef = useRef(null);
  const synthRef = useRef(null);
  const callbacksRef = useRef({
    onLoadedMetadata,
    onTimeUpdate,
    onPauseOrSeek,
    onEnded,
  });

  const demoScript = useMemo(
    () => getDemoLessonScript(lesson, course),
    [lesson, course]
  );

  const [nativeFailed, setNativeFailed] = useState(false);
  const isDemoMode =
    nativeFailed || !videoUrl || String(videoUrl).startsWith("demo://");

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => savedStoppedSeconds || 0);
  const [duration, setDuration] = useState(() =>
    isDemoMode ? demoScript.durationSeconds : 0
  );
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const demoTimeRef = useRef(savedStoppedSeconds || 0);
  const demoDurationRef = useRef(demoScript.durationSeconds);
  const isPlayingRef = useRef(false);
  const volumeRef = useRef(0.85);
  const mutedRef = useRef(false);
  const endedRef = useRef(false);
  const controllerRef = useRef(null);

  useEffect(() => {
    callbacksRef.current = {
      onLoadedMetadata,
      onTimeUpdate,
      onPauseOrSeek,
      onEnded,
    };
  });

  useEffect(() => {
    demoDurationRef.current = demoScript.durationSeconds;
  }, [demoScript.durationSeconds]);

  const drawDemoAt = useCallback(
    (sec, playingFlag) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      renderDemoVideoFrame(
        ctx,
        demoScript,
        sec,
        demoDurationRef.current,
        playingFlag
      );
    },
    [demoScript]
  );

  const pauseDemo = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    synthRef.current?.stop();
    drawDemoAt(demoTimeRef.current, false);
    if (controllerRef.current) {
      callbacksRef.current.onPauseOrSeek?.({
        currentTarget: controllerRef.current,
      });
    }
  }, [drawDemoAt]);

  const startDemo = useCallback(async () => {
    setHasInteracted(true);
    if (demoTimeRef.current >= demoDurationRef.current) {
      demoTimeRef.current = 0;
      setCurrentTime(0);
    }
    endedRef.current = false;
    isPlayingRef.current = true;
    setIsPlaying(true);

    if (!synthRef.current) {
      synthRef.current = createDemoAudioSynth(demoScript.notes);
    }
    synthRef.current.start(volumeRef.current, mutedRef.current);
  }, [demoScript.notes]);

  // Expose unified video controller on externalVideoRef when in Demo Mode
  useEffect(() => {
    if (!isDemoMode) return undefined;

    const controller = {
      get currentTime() {
        return demoTimeRef.current;
      },
      set currentTime(val) {
        const next = Math.max(
          0,
          Math.min(demoDurationRef.current, Number(val) || 0)
        );
        demoTimeRef.current = next;
        endedRef.current = false;
        setCurrentTime(next);
        drawDemoAt(next, isPlayingRef.current);
      },
      get duration() {
        return demoDurationRef.current;
      },
      get paused() {
        return !isPlayingRef.current;
      },
      get ended() {
        return endedRef.current;
      },
      get muted() {
        return mutedRef.current;
      },
      set muted(val) {
        mutedRef.current = Boolean(val);
        setIsMuted(Boolean(val));
        synthRef.current?.setGain(volumeRef.current, mutedRef.current);
      },
      get volume() {
        return volumeRef.current;
      },
      set volume(val) {
        const clamped = Math.max(0, Math.min(1, Number(val) || 0));
        volumeRef.current = clamped;
        setVolume(clamped);
        synthRef.current?.setGain(clamped, mutedRef.current);
      },
      play() {
        return startDemo();
      },
      pause() {
        pauseDemo();
      },
    };

    controllerRef.current = controller;
    if (externalVideoRef) {
      externalVideoRef.current = controller;
    }

    drawDemoAt(demoTimeRef.current, false);
    callbacksRef.current.onLoadedMetadata?.({ currentTarget: controller });

    return () => {
      synthRef.current?.destroy();
      synthRef.current = null;
    };
  }, [isDemoMode, externalVideoRef, startDemo, pauseDemo, drawDemoAt]);

  // Animation loop advancing Demo Video frame & audio in real time
  useEffect(() => {
    if (!isDemoMode || !isPlaying) return undefined;

    let rafId = 0;
    let lastStamp = performance.now();
    let lastUiSync = lastStamp;

    const tick = (now) => {
      const delta = (now - lastStamp) / 1000;
      lastStamp = now;

      const nextTime = Math.min(
        demoDurationRef.current,
        demoTimeRef.current + Math.min(0.25, delta)
      );
      demoTimeRef.current = nextTime;
      drawDemoAt(nextTime, true);

      if (now - lastUiSync >= 200 || nextTime >= demoDurationRef.current) {
        lastUiSync = now;
        setCurrentTime(nextTime);
        if (controllerRef.current) {
          callbacksRef.current.onTimeUpdate?.({
            currentTarget: controllerRef.current,
          });
        }
      }

      if (nextTime >= demoDurationRef.current) {
        endedRef.current = true;
        isPlayingRef.current = false;
        setIsPlaying(false);
        synthRef.current?.stop();
        if (controllerRef.current) {
          callbacksRef.current.onEnded?.({
            currentTarget: controllerRef.current,
          });
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDemoMode, isPlaying, drawDemoAt]);

  // Sync externalVideoRef directly in native <video> mode
  useEffect(() => {
    if (!isDemoMode && externalVideoRef) {
      externalVideoRef.current = nativeVideoRef.current;
    }
  }, [isDemoMode, externalVideoRef]);

  // Browser fullscreen state sync
  useEffect(() => {
    const handleFullscreenChange = () => {
      const fsElement =
        document.fullscreenElement || document.webkitFullscreenElement;
      setIsFullscreen(Boolean(fsElement && fsElement === containerRef.current));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  const activeCaption = useMemo(() => {
    const lines = demoScript.captions;
    const total = Math.max(1, duration || demoScript.durationSeconds);
    const pct = Math.max(0, Math.min(0.999, currentTime / total));
    const idx = Math.floor(pct * lines.length);
    return lines[idx] || lines[0];
  }, [demoScript, currentTime, duration]);

  const handleTogglePlay = async () => {
    if (isDemoMode) {
      if (isPlaying) {
        pauseDemo();
      } else {
        await startDemo();
      }
      return;
    }

    const vid = nativeVideoRef.current;
    if (!vid) return;
    if (vid.paused || vid.ended) {
      setHasInteracted(true);
      await vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  };

  const handleSeek = (e) => {
    const nextSec = Number(e.target.value);
    if (!Number.isFinite(nextSec)) return;
    setHasInteracted(true);

    if (isDemoMode) {
      demoTimeRef.current = nextSec;
      endedRef.current = false;
      setCurrentTime(nextSec);
      drawDemoAt(nextSec, isPlaying);
      if (controllerRef.current) {
        callbacksRef.current.onPauseOrSeek?.({
          currentTarget: controllerRef.current,
        });
      }
      return;
    }

    const vid = nativeVideoRef.current;
    if (!vid) return;
    vid.currentTime = nextSec;
    setCurrentTime(nextSec);
    onPauseOrSeek?.({ currentTarget: vid });
  };

  const handleVolumeSlider = (e) => {
    const nextVol = Number(e.target.value);
    const nextMuted = nextVol === 0;
    volumeRef.current = nextVol;
    mutedRef.current = nextMuted;
    setVolume(nextVol);
    setIsMuted(nextMuted);

    if (isDemoMode) {
      synthRef.current?.setGain(nextVol, nextMuted);
      return;
    }

    const vid = nativeVideoRef.current;
    if (vid) {
      vid.volume = nextVol;
      vid.muted = nextMuted;
    }
  };

  const handleSoundRestore = () => {
    const restoredVol = volume > 0.05 ? volume : 0.85;
    volumeRef.current = restoredVol;
    mutedRef.current = false;
    setVolume(restoredVol);
    setIsMuted(false);

    if (isDemoMode) {
      synthRef.current?.setGain(restoredVol, false);
      return;
    }

    const vid = nativeVideoRef.current;
    if (vid) {
      vid.muted = false;
      vid.volume = restoredVol;
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    mutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (isDemoMode) {
      synthRef.current?.setGain(volumeRef.current, nextMuted);
      return;
    }

    const vid = nativeVideoRef.current;
    if (vid) {
      vid.muted = nextMuted;
      if (!nextMuted && vid.volume === 0) {
        vid.volume = volume > 0.05 ? volume : 0.85;
        setVolume(vid.volume);
      }
    }
  };

  const handleToggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;

    const fsElement =
      document.fullscreenElement || document.webkitFullscreenElement;
    if (fsElement) {
      if (document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      return;
    }

    try {
      if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      } else if (nativeVideoRef.current?.webkitEnterFullscreen) {
        nativeVideoRef.current.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
  };

  const handleRestartClick = (e) => {
    e.stopPropagation();
    setHasInteracted(true);
    if (isDemoMode) {
      demoTimeRef.current = 0;
      endedRef.current = false;
      setCurrentTime(0);
      drawDemoAt(0, true);
      startDemo();
    }
    onRestartLesson?.();
  };

  const handlePlaybackSpeedChange = (nextRate) => {
    setPlaybackRate(nextRate);
    setSpeedMenuOpen(false);
    const vid = getVideoEl();
    if (vid) {
      vid.playbackRate = nextRate;
    }
  };

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      className={`group relative overflow-hidden bg-[#0a0605] text-white shadow-sm ${
        isFullscreen
          ? "flex h-screen w-screen flex-col justify-center rounded-none"
          : "rounded-xl"
      }`}
    >
      <div
        className={`relative w-full bg-[#0a0605] ${
          isFullscreen ? "h-full" : "aspect-video"
        }`}
      >
        {isDemoMode ? (
          <>
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              onClick={handleTogglePlay}
              className="h-full w-full cursor-pointer object-contain bg-[#0a0605]"
            />

            {/* Show cover poster cleanly before first Play/Seek interaction */}
            {!isPlaying && !hasInteracted && poster && (
              <img
                src={poster}
                alt={lesson?.title || course?.title || "Lesson preview"}
                onClick={handleTogglePlay}
                className="absolute inset-0 h-full w-full cursor-pointer object-cover"
              />
            )}
          </>
        ) : (
          <video
            ref={nativeVideoRef}
            key={`${courseId}-${lesson?.id || "default"}`}
            src={videoUrl}
            poster={poster}
            playsInline
            onClick={handleTogglePlay}
            onPlay={() => {
              setHasInteracted(true);
              setIsPlaying(true);
            }}
            onPause={(e) => {
              setIsPlaying(false);
              setCurrentTime(e.currentTarget.currentTime || 0);
              onPauseOrSeek?.(e);
            }}
            onSeeked={(e) => {
              setCurrentTime(e.currentTarget.currentTime || 0);
              onPauseOrSeek?.(e);
            }}
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              if (Number.isFinite(vid.duration)) {
                setDuration(vid.duration);
              }
              vid.volume = volume;
              vid.muted = isMuted;
              vid.playbackRate = playbackRate;
              onLoadedMetadata?.(e);
              if (Number.isFinite(vid.currentTime)) {
                setCurrentTime(vid.currentTime);
              }
            }}
            onTimeUpdate={(e) => {
              setCurrentTime(e.currentTarget.currentTime || 0);
              if (Number.isFinite(e.currentTarget.duration)) {
                setDuration(e.currentTarget.duration);
              }
              onTimeUpdate?.(e);
            }}
            onVolumeChange={(e) => {
              setIsMuted(
                e.currentTarget.muted || e.currentTarget.volume === 0
              );
              if (!e.currentTarget.muted && e.currentTarget.volume > 0) {
                setVolume(e.currentTarget.volume);
              }
            }}
            onEnded={(e) => {
              setIsPlaying(false);
              onEnded?.(e);
            }}
            onError={() => setNativeFailed(true)}
            className="h-full w-full cursor-pointer object-contain bg-black"
          />
        )}

        {/* Stopped Timestamp Chip when paused/resuming */}
        {!isPlaying && savedStoppedSeconds > 0 && (
          <div className="absolute left-3.5 top-3.5 z-10 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0a0605]/85 px-3 py-1 text-[11px] font-bold text-white shadow-md ring-1 ring-white/15 backdrop-blur-xs">
              <PauseCircle className="h-3.5 w-3.5 text-[#ff5a2a]" />
              <span>Stopped at {formatClock(savedStoppedSeconds)}</span>
              {lastWatchedWhen && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-white/75">
                  <Clock className="h-2.5 w-2.5 text-[#ff7650]" />
                  {lastWatchedWhen}
                </span>
              )}
            </span>

            {onRestartLesson && (
              <button
                type="button"
                onClick={handleRestartClick}
                title="Restart from 00:00"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0a0605]/85 px-2.5 py-1 text-[10px] font-bold text-white/90 ring-1 ring-white/15 backdrop-blur-xs transition hover:bg-[#f0440a]"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                00:00
              </button>
            )}
          </div>
        )}

        {/* Center Play Button Overlay */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label="Play video"
            className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/20 focus:outline-none"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-[#f0440a] shadow-2xl ring-4 ring-white/25 transition-transform duration-200 hover:scale-110 hover:bg-[#f0440a] hover:text-white">
              <Play className="ml-1 h-7 w-7 fill-current" />
            </span>
          </button>
        )}

        {/* Custom Bottom Gradient Control Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0a0605]/95 via-[#0a0605]/75 to-transparent px-3 pb-2.5 pt-8 sm:px-4"
        >
          {/* Orange Seek Timeline */}
          <div className="relative mb-2 flex items-center">
            <div className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f0440a] to-[#ff7650]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step="1"
              value={Math.min(currentTime, duration > 0 ? duration : 100)}
              onChange={handleSeek}
              aria-label="Seek video timeline"
              className="absolute inset-0 h-3 w-full cursor-pointer opacity-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white">
            {/* Left Controls: Play/Pause, Sound Volume, Explicit Mute Icon, Time */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                title={isPlaying ? "Pause" : "Play"}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#f0440a]"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>

              {/* Sound Icon + Volume Control */}
              <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-1">
                <button
                  type="button"
                  onClick={handleSoundRestore}
                  aria-label="Sound on"
                  title="Sound"
                  className={`cursor-pointer transition ${
                    !isMuted && volume > 0
                      ? "text-[#ff7650]"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeSlider}
                  aria-label="Volume level"
                  className="hidden h-1 w-14 cursor-pointer accent-[#f0440a] sm:block"
                />
              </div>

              {/* Explicit Mute / Unmute Icon */}
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                aria-pressed={isMuted}
                title={isMuted ? "Unmute" : "Mute"}
                className={`grid h-8 w-8 cursor-pointer place-items-center rounded-full transition ${
                  isMuted
                    ? "bg-[#f0440a] text-white shadow-xs"
                    : "bg-white/10 text-white/85 hover:bg-white/20"
                }`}
              >
                <VolumeX className="h-4 w-4" />
              </button>

              <span className="ml-1 font-mono text-[11px] font-medium text-white/90">
                {formatClock(currentTime)} / {formatClock(duration)}
              </span>
            </div>

            {/* Right Controls: Playback Speed + Full View Fullscreen Button */}
            <div className="relative flex items-center gap-1.5 sm:gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSpeedMenuOpen((prev) => !prev)}
                  aria-label="Playback speed"
                  aria-expanded={speedMenuOpen}
                  title="Playback speed"
                  className={`inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-2.5 text-[11px] font-bold transition ${
                    playbackRate !== 1
                      ? "bg-[#f0440a] text-white shadow-xs"
                      : "bg-white/10 text-white/90 hover:bg-white/20"
                  }`}
                >
                  {playbackRate}x
                </button>

                {speedMenuOpen && (
                  <div className="absolute bottom-10 right-0 z-30 flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#120d0b] py-1 shadow-xl">
                    {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handlePlaybackSpeedChange(rate)}
                        className={`cursor-pointer px-3.5 py-1.5 text-left text-[11px] font-semibold transition ${
                          playbackRate === rate
                            ? "bg-[#f0440a] text-white"
                            : "text-white/80 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={
                  isFullscreen ? "Exit full screen" : "Expand full screen"
                }
                title={isFullscreen ? "Exit Full View" : "Full View"}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#f0440a]"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
