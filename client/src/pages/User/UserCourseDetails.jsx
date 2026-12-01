import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  PauseCircle,
  Play,
  RotateCcw,
} from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseCurriculumSection from "../../components/Admin/CourseCurriculumSection";
import { getCourseById } from "../../data/coursesData";
import {
  getInstructorCourseById,
  getLessonVideoUrl,
} from "../../services/instructorCourseService";
import {
  clearLessonStoppedTime,
  enrollInCourse,
  formatLastWatchedTime,
  formatStoppedTimestamp,
  getCourseResumeState,
  getCourseWatchProgress,
  getEnrolledCourseIds,
  getSampleLessonVideoUrl,
  getSavedCourseIds,
  getWatchedMap,
  saveLessonStoppedTime,
  toggleLessonWatched,
  toggleSavedCourseId,
} from "../../services/learningService";
import { normalizeCourseChapters } from "../../utils/courseDetailsHelpers";

export const UserCourseDetails = () => {
  const { courseId } = useParams();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [savedIds, setSavedIds] = useState(getSavedCourseIds);
  const [enrolledIds, setEnrolledIds] = useState(getEnrolledCourseIds);
  const [watchedMap, setWatchedMap] = useState(getWatchedMap);
  const [resumeState, setResumeState] = useState(() =>
    getCourseResumeState(courseId)
  );

  const course =
    getCourseById(courseId) ||
    getInstructorCourseById(courseId) ||
    (location.state?.course?.id === courseId ? location.state.course : null);

  const chapters = useMemo(() => normalizeCourseChapters(course), [course]);
  const allLessons = useMemo(
    () =>
      chapters.flatMap((ch) =>
        (ch.lessons || []).map((lesson) => ({
          ...lesson,
          chapterTitle: ch.title,
          chapterNumber: ch.number,
        }))
      ),
    [chapters]
  );

  const [selectedLessonId, setSelectedLessonId] = useState(() => {
    const initialResume = getCourseResumeState(courseId);
    if (
      initialResume.lastLessonId &&
      allLessons.some((l) => l.id === initialResume.lastLessonId)
    ) {
      return initialResume.lastLessonId;
    }
    return allLessons[0]?.id || null;
  });

  const currentLessonIndex = useMemo(() => {
    const idx = allLessons.findIndex((l) => l.id === selectedLessonId);
    return idx >= 0 ? idx : 0;
  }, [allLessons, selectedLessonId]);

  const activeLesson = allLessons[currentLessonIndex] || allLessons[0] || null;
  const activeVideoUrl = activeLesson
    ? getLessonVideoUrl(activeLesson) ||
      getSampleLessonVideoUrl(activeLesson, currentLessonIndex)
    : "";

  const activeStopInfo = activeLesson
    ? resumeState.lessons?.[activeLesson.id] || null
    : null;
  const activeStoppedSeconds = Number(activeStopInfo?.stoppedAt) || 0;
  const activeStoppedWhen = activeStopInfo?.updatedAt
    ? formatLastWatchedTime(activeStopInfo.updatedAt)
    : "";

  const videoRef = useRef(null);
  const pendingSeekRef = useRef(
    activeLesson && activeStoppedSeconds > 0
      ? { lessonId: activeLesson.id, time: activeStoppedSeconds }
      : null
  );
  const lastSavedSecRef = useRef(-1);
  const activeContextRef = useRef({
    courseId: course?.id,
    lessonId: activeLesson?.id,
  });

  useEffect(() => {
    activeContextRef.current = {
      courseId: course?.id,
      lessonId: activeLesson?.id,
    };
  }, [course?.id, activeLesson?.id]);

  // Persist current video timestamp on component unmount
  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      const { courseId: cId, lessonId: lId } = activeContextRef.current;
      if (
        cId &&
        lId &&
        videoEl &&
        Number.isFinite(videoEl.currentTime) &&
        videoEl.currentTime > 1 &&
        !videoEl.ended
      ) {
        saveLessonStoppedTime(
          cId,
          lId,
          videoEl.currentTime,
          videoEl.duration || 0
        );
      }
    };
  }, [activeLesson?.id]);

  const isMyLearningView =
    location.pathname.startsWith("/student/my-learning") ||
    Boolean(location.state?.fromMyLearning);
  const fromSaved = Boolean(location.state?.fromSaved);

  const backTarget = isMyLearningView
    ? "/student/my-learning"
    : fromSaved
      ? "/student/courses?saved=true"
      : "/student/courses";

  const isSaved = course ? savedIds.includes(course.id) : false;
  const isEnrolled = course ? enrolledIds.includes(course.id) : false;

  const progress = useMemo(
    () => getCourseWatchProgress(course, watchedMap),
    [course, watchedMap]
  );

  const persistVideoPosition = (videoEl, forceStateSync = true) => {
    if (!course || !activeLesson || !videoEl) return;
    const sec = Math.floor(videoEl.currentTime || 0);
    if (sec <= 0 || videoEl.ended) return;

    saveLessonStoppedTime(
      course.id,
      activeLesson.id,
      sec,
      videoEl.duration || 0
    );
    lastSavedSecRef.current = sec;

    if (forceStateSync) {
      setResumeState(getCourseResumeState(course.id));
    }
  };

  const handleVideoLoadedMetadata = (e) => {
    const vid = e.currentTarget;
    const pending = pendingSeekRef.current;
    if (
      pending &&
      pending.lessonId === activeLesson?.id &&
      pending.time > 0 &&
      Number.isFinite(vid.duration)
    ) {
      const target = Math.min(pending.time, Math.max(0, vid.duration - 1));
      if (target > 0) {
        vid.currentTime = target;
      }
      pendingSeekRef.current = null;
    }
  };

  const handleVideoTimeUpdate = (e) => {
    const vid = e.currentTarget;
    const sec = Math.floor(vid.currentTime || 0);
    if (
      sec > 0 &&
      Math.abs(sec - lastSavedSecRef.current) >= 2 &&
      !vid.paused
    ) {
      persistVideoPosition(vid, true);
    }
  };

  const handleVideoPauseOrSeek = (e) => {
    persistVideoPosition(e.currentTarget, true);
  };

  const handleVideoEnded = () => {
    if (!course || !activeLesson) return;
    const nextWatched = toggleLessonWatched(course.id, activeLesson.id, true);
    setWatchedMap(nextWatched);
    clearLessonStoppedTime(course.id, activeLesson.id);
    setResumeState(getCourseResumeState(course.id));
    toast.success(`Completed "${activeLesson.title}"`);
  };

  const handleSelectLesson = (lesson, autoPlay = true) => {
    if (!course || !lesson) return;
    if (videoRef.current && activeLesson && videoRef.current.currentTime > 1) {
      persistVideoPosition(videoRef.current, false);
    }

    const latestResume = getCourseResumeState(course.id);
    const savedSec = Number(latestResume.lessons?.[lesson.id]?.stoppedAt) || 0;
    pendingSeekRef.current =
      savedSec > 0 ? { lessonId: lesson.id, time: savedSec } : null;
    lastSavedSecRef.current = savedSec;

    setSelectedLessonId(lesson.id);
    saveLessonStoppedTime(course.id, lesson.id, savedSec);
    setResumeState(getCourseResumeState(course.id));

    if (autoPlay) {
      setTimeout(() => {
        videoRef.current?.play?.().catch(() => {});
      }, 120);
    }
  };

  const handleResumeSavedPosition = () => {
    if (!activeLesson || !videoRef.current) return;
    if (activeStoppedSeconds > 0 && Number.isFinite(videoRef.current.duration)) {
      videoRef.current.currentTime = Math.min(
        activeStoppedSeconds,
        Math.max(0, videoRef.current.duration - 1)
      );
    }
    videoRef.current.play?.().catch(() => {});
  };

  const handleRestartLesson = () => {
    if (!course || !activeLesson || !videoRef.current) return;
    videoRef.current.currentTime = 0;
    clearLessonStoppedTime(course.id, activeLesson.id);
    setResumeState(getCourseResumeState(course.id));
    videoRef.current.play?.().catch(() => {});
  };

  const handleToggleSave = () => {
    if (!course) return;
    const { next, isSaved: nowSaved } = toggleSavedCourseId(course.id);
    setSavedIds(next);
    toast.success(
      nowSaved
        ? `Saved "${course.title}"`
        : `Removed "${course.title}" from saved courses`
    );
  };

  const handleEnroll = () => {
    if (!course) return;
    if (isEnrolled) {
      handleResumeSavedPosition();
      return;
    }
    const next = enrollInCourse(course.id);
    setEnrolledIds(next);
    toast.success(
      `Purchased & enrolled in "${course.title}"! Added to My Learning.`
    );
  };

  const handleToggleWatchedStatus = (e, lesson) => {
    e.stopPropagation();
    if (!course) return;
    const nextMap = toggleLessonWatched(course.id, lesson.id);
    setWatchedMap(nextMap);
  };

  const breadcrumbItems = isMyLearningView
    ? [
        { label: "Home", to: "/student" },
        { label: "My Learning", to: "/student/my-learning" },
        { label: course ? course.title : "Course Details" },
      ]
    : [
        { label: "Home", to: "/student" },
        {
          label: fromSaved ? "Saved Courses" : "Courses",
          to: backTarget,
        },
        { label: course ? course.title : "Course Details" },
      ];

  // Left-side inline Video Player + Exact Stopped Timing Resume UI
  const leftVideoPlayerSlot = course ? (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#0a0605] text-white">
      <div className="relative aspect-video w-full bg-black">
        <video
          ref={videoRef}
          key={`${course.id}-${activeLesson?.id || "default"}`}
          src={activeVideoUrl}
          poster={course.image}
          controls
          playsInline
          onLoadedMetadata={handleVideoLoadedMetadata}
          onTimeUpdate={handleVideoTimeUpdate}
          onPause={handleVideoPauseOrSeek}
          onSeeked={handleVideoPauseOrSeek}
          onEnded={handleVideoEnded}
          className="h-full w-full object-cover"
        />

        {/* Stopped-Timing Overlay Chip */}
        {activeStoppedSeconds > 0 && (
          <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0a0605]/85 px-3 py-1 text-[11px] font-bold text-white shadow-md ring-1 ring-white/15 backdrop-blur-xs">
            <PauseCircle className="h-3.5 w-3.5 text-[#ff5a2a]" />
            <span>
              Stopped at {formatStoppedTimestamp(activeStoppedSeconds)}
            </span>
          </div>
        )}
      </div>

      {/* Active Lesson & Resume Metadata Bar */}
      <div className="flex flex-col gap-2.5 border-t border-white/10 bg-[#0a0605] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#ff5a2a]">
            {activeLesson?.chapterTitle || "Now Playing"} •{" "}
            {activeLesson?.duration || course.duration}
          </p>
          <p className="truncate text-xs font-bold text-white sm:text-sm">
            {activeLesson?.title || course.title}
          </p>
          {activeStoppedSeconds > 0 ? (
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-white/75">
              <Clock className="h-3 w-3 text-[#ff7650]" />
              <span>
                Left off at{" "}
                <strong className="text-white">
                  {formatStoppedTimestamp(activeStoppedSeconds)}
                </strong>
                {activeStoppedWhen ? ` (${activeStoppedWhen})` : ""}
              </span>
            </p>
          ) : (
            <p className="mt-0.5 text-[11px] text-white/60">
              Your exact playback time is saved automatically whenever you pause or leave.
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {activeStoppedSeconds > 0 ? (
            <>
              <button
                type="button"
                onClick={handleResumeSavedPosition}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
              >
                <Play className="h-3 w-3 fill-current" />
                Resume {formatStoppedTimestamp(activeStoppedSeconds)}
              </button>
              <button
                type="button"
                onClick={handleRestartLesson}
                title="Restart lesson from 00:00"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white/90 transition hover:bg-white/20"
              >
                <RotateCcw className="h-3 w-3" />
                00:00
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleResumeSavedPosition}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
            >
              <Play className="h-3 w-3 fill-current" />
              Watch Lesson
            </button>
          )}
        </div>
      </div>
    </div>
  ) : null;

  // Compact Watch Progress Banner inside Left Card
  const leftProgressBanner = course ? (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Course Progress
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900">
            {progress.watchedCount} of {progress.totalCount} lessons watched (
            {progress.percentage}%)
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            progress.isCompleted
              ? "bg-emerald-500/15 text-emerald-700"
              : "bg-indigo-50 text-[#f0440a]"
          }`}
        >
          {progress.isCompleted ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </>
          ) : (
            `${progress.totalCount - progress.watchedCount} remaining`
          )}
        </span>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          style={{ width: `${progress.percentage}%` }}
          className={`h-full rounded-full transition-all duration-300 ${
            progress.isCompleted ? "bg-emerald-500" : "bg-[#f0440a]"
          }`}
        />
      </div>
    </div>
  ) : null;

  return (
    <UserLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex min-w-0 flex-col space-y-4 p-3.5 sm:space-y-6 sm:p-6 lg:h-full lg:p-7">
        {/* Header Row matching AdminCourseDetails */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <Breadcrumbs
            items={breadcrumbItems}
            backTo={backTarget}
            backLabel={
              isMyLearningView ? "Back to My Learning" : "Back to Courses"
            }
          />

          {course && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={handleToggleSave}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    isSaved ? "fill-[#f0440a] text-[#f0440a]" : "text-slate-500"
                  }`}
                />
                {isSaved ? "Saved" : "Save"}
              </button>

              <button
                type="button"
                onClick={handleEnroll}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition ${
                  isEnrolled
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-[#f0440a] hover:bg-[#cf3607]"
                }`}
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isEnrolled
                  ? activeStoppedSeconds > 0
                    ? `Resume (${formatStoppedTimestamp(activeStoppedSeconds)})`
                    : "Continue Watching"
                  : "Buy & Join Course"}
              </button>
            </div>
          )}
        </div>

        {!course ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            <h1 className="headfont mt-3 text-lg font-bold text-slate-900">
              Course not found
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              The course you are looking for does not exist or may have been
              updated.
            </p>
            <Link
              to={backTarget}
              className="mt-5 inline-flex items-center justify-center rounded-full bg-[#f0440a] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
            >
              {isMyLearningView ? "Back to My Learning" : "Browse All Courses"}
            </Link>
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
            {/* Left Side: Live Video + Stopped Timing + Admin Replicated Summary */}
            <div className="min-w-0 lg:col-span-7 lg:h-full lg:overflow-y-auto lg:pr-1">
              <CourseDetailsSidebarCard
                course={course}
                hideStatusBadge
                enableAdminInstructorLink={false}
                topMediaSlot={leftVideoPlayerSlot}
                afterSummarySlot={leftProgressBanner}
              />
            </div>

            {/* Right Side: Replicated Chapter & Lesson List with Stopped Timestamps */}
            <div className="min-w-0 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-1">
              <CourseCurriculumSection
                course={course}
                chapters={chapters}
                onPlayLesson={(lesson) => handleSelectLesson(lesson, true)}
                userWatchState={{
                  activeLessonId: activeLesson?.id,
                  watchedIds: progress.watchedIds,
                  lessonTimestamps: resumeState.lessons,
                  onToggleWatched: handleToggleWatchedStatus,
                  formatStoppedTimestamp,
                  formatLastWatchedTime,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default UserCourseDetails;
