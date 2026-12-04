import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, Bookmark, Loader2, Play } from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import UnpurchasedCourseDetailsView from "../../components/User/UnpurchasedCourseDetailsView";
import PurchasedCourseDetailsView from "../../components/User/PurchasedCourseDetailsView";
import CourseUnlockModal from "../../components/User/CourseUnlockModal";
import SucessPopup from "../../components/common/SucessPopup";
import { getCourseById } from "../../data/coursesData";
import { isPrivateLessonVideo } from "../../services/lessonVideoService";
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
  getPurchasedChapterIds,
  getSampleLessonVideoUrl,
  getSavedCourseIds,
  getWatchedMap,
  purchaseCourseChapter,
  saveLessonStoppedTime,
  toggleLessonWatched,
  toggleSavedCourseId,
} from "../../services/learningService";
import {
  enrollFreeCourseApi,
  fetchStudentCourseDetailApi,
  fetchStudentCourseProgressApi,
  isMongoObjectId,
  purchaseCourseOrChapterApi,
  toggleSaveCourseApi,
  updateStudentVideoProgressApi,
} from "../../services/studentApiService";
import { useAuth } from "../../context/AuthContext";
import { recordSplitTransaction } from "../../services/financeService";
import { normalizeCourseChapters } from "../../utils/courseDetailsHelpers";

const buildApiProgressSnapshot = (progressData) => {
  if (!progressData || !Array.isArray(progressData.lessons)) {
    return { watchedIds: [], lessonTimestamps: {} };
  }
  const watchedIds = [];
  const lessonTimestamps = {};
  progressData.lessons.forEach((lessonItem) => {
    (lessonItem.videos || []).forEach((vid) => {
      const vidId = String(vid._id || vid.id || "");
      if (!vidId) return;
      if (vid.isCompleted) {
        watchedIds.push(vidId);
      }
      if (Number(vid.watchedSeconds) > 0) {
        lessonTimestamps[vidId] = {
          stoppedAt: Number(vid.watchedSeconds),
          duration: Number(vid.duration) || 0,
          updatedAt: vid.lastWatchedAt || null,
        };
      }
    });
  });
  return { watchedIds, lessonTimestamps };
};

export const UserCourseDetails = () => {
  const { user } = useAuth();
  const { courseId } = useParams();
  const location = useLocation();
  const isApiCourseId = isMongoObjectId(courseId);

  const [searchQuery, setSearchQuery] = useState("");
  const [savedIds, setSavedIds] = useState(getSavedCourseIds);
  const [enrolledIds, setEnrolledIds] = useState(getEnrolledCourseIds);
  const [purchasedChapterIds, setPurchasedChapterIds] = useState(() =>
    getPurchasedChapterIds(courseId)
  );
  const [watchedMap, setWatchedMap] = useState(getWatchedMap);
  const [resumeState, setResumeState] = useState(() =>
    getCourseResumeState(courseId)
  );
  const [apiCourse, setApiCourse] = useState(null);
  const [apiEnrollment, setApiEnrollment] = useState(null);
  const [apiWatchSnapshot, setApiWatchSnapshot] = useState({
    watchedIds: [],
    lessonTimestamps: {},
  });
  const [loadingApiCourse, setLoadingApiCourse] = useState(isApiCourseId);
  const [isHeroPlaying, setIsHeroPlaying] = useState(false);
  const [unlockModalState, setUnlockModalState] = useState(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState(null);

  useEffect(() => {
    if (!isApiCourseId) return undefined;
    let active = true;
    fetchStudentCourseDetailApi(courseId, user)
      .then(({ course: fetchedCourse, progressData }) => {
        if (!active) return;
        setApiCourse(fetchedCourse);
        setApiEnrollment(progressData?.enrollment || null);
        setApiWatchSnapshot(buildApiProgressSnapshot(progressData));
        if (fetchedCourse?.isSaved) {
          setSavedIds((prev) =>
            prev.includes(fetchedCourse.id) ? prev : [...prev, fetchedCourse.id]
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setApiCourse(null);
      })
      .finally(() => {
        if (active) setLoadingApiCourse(false);
      });

    return () => {
      active = false;
    };
  }, [courseId, isApiCourseId, user]);

  const fallbackCourse =
    getCourseById(courseId) ||
    getInstructorCourseById(courseId) ||
    (location.state?.course?.id === courseId ? location.state.course : null);
  const course = isApiCourseId ? apiCourse || fallbackCourse : fallbackCourse;
  const isApiCourse = Boolean(course?.isApiCourse || isApiCourseId);

  const chapters = useMemo(() => {
    const baseChapters = normalizeCourseChapters(course);
    if (!isApiCourse) return baseChapters;
    const isCourseFree = Number(course?.price ?? course?.fee ?? 0) === 0;
    return baseChapters.map((ch) => ({
      ...ch,
      lessons: (ch.lessons || []).map((lesson) => ({
        ...lesson,
        free: Boolean(lesson.free) || isCourseFree || Number(ch.price ?? 0) === 0,
      })),
    }));
  }, [course, isApiCourse]);

  const allLessons = useMemo(
    () =>
      chapters.flatMap((ch) =>
        (ch.lessons || []).map((lesson) => ({
          ...lesson,
          chapterId: ch.id,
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
    if (!allLessons.length) return 0;
    const idx = allLessons.findIndex((l) => l.id === selectedLessonId);
    if (idx >= 0) return idx;
    const resumeVid =
      apiEnrollment?.lastWatchedVideo?._id || apiEnrollment?.lastWatchedVideo;
    if (resumeVid) {
      const rIdx = allLessons.findIndex((l) => l.id === String(resumeVid));
      if (rIdx >= 0) return rIdx;
    }
    return 0;
  }, [allLessons, selectedLessonId, apiEnrollment]);

  const activeLesson = allLessons[currentLessonIndex] || allLessons[0] || null;
  const activeVideoUrl = activeLesson
    ? isPrivateLessonVideo(activeLesson, course)
      ? ""
      : getLessonVideoUrl(activeLesson) ||
        getSampleLessonVideoUrl(activeLesson, currentLessonIndex, course)
    : "";

  const activeResumeLessons = isApiCourse
    ? apiWatchSnapshot.lessonTimestamps
    : resumeState.lessons;
  const activeStopInfo = activeLesson
    ? activeResumeLessons?.[activeLesson.id] || null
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
  const lastApiSyncSecRef = useRef(-10);
  const purchasingRef = useRef(false);
  const activeContextRef = useRef({
    courseId: course?.id,
    lessonId: activeLesson?.id,
    isApiCourse,
  });

  useEffect(() => {
    activeContextRef.current = {
      courseId: course?.id,
      lessonId: activeLesson?.id,
      isApiCourse,
    };
  }, [course?.id, activeLesson?.id, isApiCourse]);

  // Persist current video timestamp on component unmount
  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      const {
        courseId: cId,
        lessonId: lId,
        isApiCourse: apiFlag,
      } = activeContextRef.current;
      if (
        cId &&
        lId &&
        videoEl &&
        Number.isFinite(videoEl.currentTime) &&
        videoEl.currentTime > 1 &&
        !videoEl.ended
      ) {
        if (apiFlag && isMongoObjectId(lId)) {
          updateStudentVideoProgressApi(lId, {
            watchedSeconds: videoEl.currentTime,
          }).catch(() => {});
        } else {
          saveLessonStoppedTime(
            cId,
            lId,
            videoEl.currentTime,
            videoEl.duration || 0
          );
        }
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
  const apiPurchasedChapterIds = useMemo(
    () =>
      (apiEnrollment?.unlockedLessons || []).map((id) =>
        String(id?._id || id)
      ),
    [apiEnrollment]
  );
  const effectivePurchasedChapterIds = isApiCourse
    ? apiPurchasedChapterIds
    : purchasedChapterIds;
  const isEnrolled = course
    ? isApiCourse
      ? apiEnrollment?.accessType === "full"
      : enrolledIds.includes(course.id)
    : false;
  const isUnpurchasedCourseView = Boolean(course) && !isEnrolled && !isMyLearningView;

  const courseFee = useMemo(() => {
    const numFee = Number(course?.fee ?? course?.price);
    if (
      (course?.fee !== undefined || course?.price !== undefined) &&
      Number.isFinite(numFee) &&
      numFee >= 0
    ) {
      return numFee;
    }
    const digits = parseInt(
      String(course?.price || "").replace(/[^0-9]/g, ""),
      10
    );
    return Number.isFinite(digits) && digits >= 0 ? digits : 499;
  }, [course?.fee, course?.price]);

  const originalFee = Number(course?.originalFee) || 0;

  const handleOpenCoursePurchase = () => {
    if (!course) return;
    setUnlockModalState({
      mode: "course",
      chapter: null,
      lesson: null,
    });
  };

  const handleOpenChapterPurchase = (chapter, lesson = null) => {
    if (!course || !chapter) return;
    setUnlockModalState({
      mode: "chapter",
      chapter,
      lesson,
    });
  };

  const refreshApiEnrollmentState = async (targetCourseId) => {
    try {
      const progressData = await fetchStudentCourseProgressApi(targetCourseId);
      if (progressData) {
        setApiEnrollment(progressData.enrollment || null);
        setApiWatchSnapshot(buildApiProgressSnapshot(progressData));
      }
    } catch {
      // Keep optimistic enrollment state if refresh fails
    }
  };

  const handleCompleteChapterPurchase = async (chapter) => {
    if (!course || !chapter || purchasingRef.current) return;
    purchasingRef.current = true;

    try {
      if (isApiCourse) {
        try {
          const res = await purchaseCourseOrChapterApi({
            itemType: "lesson",
            courseId: course.id,
            lessonId: chapter.id,
          });
          if (res?.enrollment) {
            setApiEnrollment(res.enrollment);
          }
          await refreshApiEnrollmentState(course.id);
        } catch (err) {
          toast.error(err?.message || "Failed to unlock chapter.");
          return;
        }
      } else {
        const updatedChapters = purchaseCourseChapter(course.id, chapter.id);
        setPurchasedChapterIds(updatedChapters);
        recordSplitTransaction({
          course,
          chapter,
          student: user,
          amount: Number(chapter?.price ?? 199),
          purchaseType: "single_chapter",
        });
      }

      const targetLesson =
        unlockModalState?.lesson || chapter.lessons?.[0] || null;
      setUnlockModalState(null);
      if (targetLesson) {
        handleSelectLesson(targetLesson, false);
      }
      setPurchaseSuccess({
        title: "Chapter Unlocked Successfully!",
        message: `You unlocked "${chapter.title}" in "${course.title}". Start watching all lessons in this chapter right away.`,
        buttonText: isMyLearningView ? "Start Watching" : "Go to My Learning",
        to: `/student/my-learning/${course.id}`,
        targetLesson,
      });
    } finally {
      purchasingRef.current = false;
    }
  };

  const handleCompleteCoursePurchase = async () => {
    if (!course || purchasingRef.current) return;
    purchasingRef.current = true;

    try {
      if (isApiCourse) {
        try {
          const enrollment =
            courseFee === 0
              ? await enrollFreeCourseApi(course.id)
              : (
                  await purchaseCourseOrChapterApi({
                    itemType: "course",
                    courseId: course.id,
                  })
                )?.enrollment;
          if (enrollment) {
            setApiEnrollment(enrollment);
          }
          await refreshApiEnrollmentState(course.id);
        } catch (err) {
          toast.error(err?.message || "Failed to complete course enrollment.");
          return;
        }
      } else {
        const next = enrollInCourse(course.id);
        setEnrolledIds(next);
        recordSplitTransaction({
          course,
          student: user,
          amount: courseFee,
          purchaseType: "full_course",
        });
      }

      setUnlockModalState(null);
      setPurchaseSuccess({
        title: "Course Purchased Successfully!",
        message: `Full lifetime access to "${course.title}" has been added to My Learning. Happy learning!`,
        buttonText: isMyLearningView ? "Continue Learning" : "Start Learning",
        to: `/student/my-learning/${course.id}`,
        targetLesson: null,
      });
    } finally {
      purchasingRef.current = false;
    }
  };

  const progress = useMemo(() => {
    if (!isApiCourse) {
      return getCourseWatchProgress(course, watchedMap);
    }
    const validIds = new Set(allLessons.map((l) => l.id));
    const watchedIds = apiWatchSnapshot.watchedIds.filter((id) =>
      validIds.has(id)
    );
    const totalCount = allLessons.length;
    const watchedCount = watchedIds.length;
    const percentage =
      totalCount > 0 ? Math.round((watchedCount / totalCount) * 100) : 0;
    return {
      watchedIds,
      watchedCount,
      totalCount,
      percentage,
      isCompleted: totalCount > 0 && watchedCount >= totalCount,
      isWatched: watchedCount > 0,
    };
  }, [isApiCourse, course, watchedMap, allLessons, apiWatchSnapshot]);

  const persistVideoPosition = (
    videoEl,
    forceStateSync = true,
    isPeriodicUpdate = false
  ) => {
    if (!course || !activeLesson || !videoEl) return;
    const sec = Math.floor(videoEl.currentTime || 0);
    if (sec <= 0 || videoEl.ended) return;

    lastSavedSecRef.current = sec;

    if (isApiCourse && isMongoObjectId(activeLesson.id)) {
      if (forceStateSync) {
        setApiWatchSnapshot((prev) => ({
          ...prev,
          lessonTimestamps: {
            ...prev.lessonTimestamps,
            [activeLesson.id]: {
              stoppedAt: sec,
              duration: Number(videoEl.duration) || 0,
              updatedAt: new Date().toISOString(),
            },
          },
        }));
      }
      if (!isPeriodicUpdate || Math.abs(sec - lastApiSyncSecRef.current) >= 10) {
        lastApiSyncSecRef.current = sec;
        updateStudentVideoProgressApi(activeLesson.id, {
          watchedSeconds: sec,
        }).catch(() => {});
      }
      return;
    }

    saveLessonStoppedTime(
      course.id,
      activeLesson.id,
      sec,
      videoEl.duration || 0
    );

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
      persistVideoPosition(vid, true, true);
    }
  };

  const handleVideoPauseOrSeek = (e) => {
    persistVideoPosition(e.currentTarget, true, false);
  };

  const handleVideoEnded = () => {
    if (!course || !activeLesson) return;

    if (isApiCourse && isMongoObjectId(activeLesson.id)) {
      const durationSec = Math.round(
        Number(videoRef.current?.duration) ||
          Number(activeLesson.durationSeconds) ||
          0
      );
      setApiWatchSnapshot((prev) => {
        const nextTimestamps = { ...prev.lessonTimestamps };
        delete nextTimestamps[activeLesson.id];
        return {
          watchedIds: prev.watchedIds.includes(activeLesson.id)
            ? prev.watchedIds
            : [...prev.watchedIds, activeLesson.id],
          lessonTimestamps: nextTimestamps,
        };
      });
      updateStudentVideoProgressApi(activeLesson.id, {
        watchedSeconds: durationSec,
        isCompleted: true,
      }).catch(() => {});
      toast.success(`Completed "${activeLesson.title}"`);
      return;
    }

    const nextWatched = toggleLessonWatched(course.id, activeLesson.id, true);
    setWatchedMap(nextWatched);
    clearLessonStoppedTime(course.id, activeLesson.id);
    setResumeState(getCourseResumeState(course.id));
    toast.success(`Completed "${activeLesson.title}"`);
  };

  const handleSelectLesson = (lesson, autoPlay = true) => {
    if (!course || !lesson) return;
    if (videoRef.current && activeLesson && videoRef.current.currentTime > 1) {
      persistVideoPosition(videoRef.current, false, false);
    }

    const latestLessonsMap = isApiCourse
      ? apiWatchSnapshot.lessonTimestamps
      : getCourseResumeState(course.id).lessons;
    const savedSec = Number(latestLessonsMap?.[lesson.id]?.stoppedAt) || 0;
    pendingSeekRef.current =
      savedSec > 0 ? { lessonId: lesson.id, time: savedSec } : null;
    lastSavedSecRef.current = savedSec;
    lastApiSyncSecRef.current = savedSec;

    setSelectedLessonId(lesson.id);
    if (!isApiCourse) {
      saveLessonStoppedTime(course.id, lesson.id, savedSec);
      setResumeState(getCourseResumeState(course.id));
    }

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
    if (!isApiCourse) {
      clearLessonStoppedTime(course.id, activeLesson.id);
      setResumeState(getCourseResumeState(course.id));
    }
    videoRef.current.play?.().catch(() => {});
  };

  const handleToggleSave = async () => {
    if (!course) return;
    if (isApiCourse) {
      const wasSaved = savedIds.includes(course.id);
      try {
        await toggleSaveCourseApi(course.id, !wasSaved);
        setSavedIds((prev) =>
          wasSaved ? prev.filter((id) => id !== course.id) : [...prev, course.id]
        );
        toast.success(
          !wasSaved
            ? `Saved "${course.title}"`
            : `Removed "${course.title}" from saved courses`
        );
      } catch (err) {
        toast.error(err?.message || "Failed to update saved courses.");
      }
      return;
    }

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
    handleOpenCoursePurchase();
  };

  const handleToggleWatchedStatus = (e, lesson) => {
    e.stopPropagation();
    if (!course) return;
    if (isApiCourse && isMongoObjectId(lesson.id)) {
      const currentlyWatched = apiWatchSnapshot.watchedIds.includes(lesson.id);
      const nextWatched = !currentlyWatched;
      setApiWatchSnapshot((prev) => ({
        ...prev,
        watchedIds: nextWatched
          ? [...prev.watchedIds, lesson.id]
          : prev.watchedIds.filter((id) => id !== lesson.id),
      }));
      updateStudentVideoProgressApi(lesson.id, {
        watchedSeconds: Number(
          apiWatchSnapshot.lessonTimestamps?.[lesson.id]?.stoppedAt || 0
        ),
        isCompleted: nextWatched,
      }).catch(() => {});
      return;
    }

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
                  : `Buy Course • ₹${courseFee}`}
              </button>
            </div>
          )}
        </div>

        {loadingApiCourse && !course ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
            <Loader2 className="mb-2.5 h-7 w-7 animate-spin text-[#f0440a]" />
            Loading course details...
          </div>
        ) : !course ? (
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
        ) : isUnpurchasedCourseView ? (
          <UnpurchasedCourseDetailsView
            course={course}
            chapters={chapters}
            allLessons={allLessons}
            courseFee={courseFee}
            originalFee={originalFee}
            purchasedChapterIds={effectivePurchasedChapterIds}
            activeLesson={activeLesson}
            activeVideoUrl={activeVideoUrl}
            isHeroPlaying={isHeroPlaying}
            onStartHeroPlayback={(lesson) => {
              setIsHeroPlaying(true);
              handleSelectLesson(lesson, true);
            }}
            videoRef={videoRef}
            activeStoppedSeconds={activeStoppedSeconds}
            activeStoppedWhen={activeStoppedWhen}
            onVideoLoadedMetadata={handleVideoLoadedMetadata}
            onVideoTimeUpdate={handleVideoTimeUpdate}
            onVideoPauseOrSeek={handleVideoPauseOrSeek}
            onVideoEnded={handleVideoEnded}
            onRestartLesson={handleRestartLesson}
            onPlayLesson={(lesson) => {
              setIsHeroPlaying(true);
              handleSelectLesson(lesson, true);
            }}
            userWatchState={{
              activeLessonId: isHeroPlaying ? activeLesson?.id : null,
              watchedIds: progress.watchedIds,
              lessonTimestamps: activeResumeLessons,
              onToggleWatched: handleToggleWatchedStatus,
              formatStoppedTimestamp,
              formatLastWatchedTime,
            }}
            onUnlockChapter={handleOpenChapterPurchase}
            onUnlockCourse={handleOpenCoursePurchase}
          />
        ) : (
          <PurchasedCourseDetailsView
            course={course}
            chapters={chapters}
            courseFee={courseFee}
            originalFee={originalFee}
            isEnrolled={isEnrolled}
            purchasedChapterIds={effectivePurchasedChapterIds}
            activeLesson={activeLesson}
            activeVideoUrl={activeVideoUrl}
            videoRef={videoRef}
            activeStoppedSeconds={activeStoppedSeconds}
            activeStoppedWhen={activeStoppedWhen}
            formatStoppedTimestamp={formatStoppedTimestamp}
            formatLastWatchedTime={formatLastWatchedTime}
            progress={progress}
            resumeState={{ lessons: activeResumeLessons }}
            onVideoLoadedMetadata={handleVideoLoadedMetadata}
            onVideoTimeUpdate={handleVideoTimeUpdate}
            onVideoPauseOrSeek={handleVideoPauseOrSeek}
            onVideoEnded={handleVideoEnded}
            onRestartLesson={handleRestartLesson}
            onPlayLesson={(lesson) => handleSelectLesson(lesson, true)}
            onToggleWatched={handleToggleWatchedStatus}
            onUnlockChapter={handleOpenChapterPurchase}
            onUnlockCourse={handleOpenCoursePurchase}
          />
        )}
      </div>

      {/* Chapter / Full Course Purchase Off-Canvas Drawer */}
      <CourseUnlockModal
        open={Boolean(unlockModalState)}
        mode={unlockModalState?.mode || "chapter"}
        course={course}
        chapter={unlockModalState?.chapter}
        lesson={unlockModalState?.lesson}
        chapters={chapters}
        courseFee={courseFee}
        originalFee={originalFee}
        onClose={() => setUnlockModalState(null)}
        onPurchaseChapter={handleCompleteChapterPurchase}
        onPurchaseCourse={handleCompleteCoursePurchase}
      />

      {purchaseSuccess && (
        <SucessPopup
          status="success"
          title={purchaseSuccess.title}
          message={purchaseSuccess.message}
          buttonText={purchaseSuccess.buttonText}
          to={purchaseSuccess.to}
          onContinue={() => {
            const pendingLesson = purchaseSuccess.targetLesson;
            setPurchaseSuccess(null);
            if (pendingLesson) {
              setIsHeroPlaying(true);
              handleSelectLesson(pendingLesson, true);
            }
          }}
        />
      )}
    </UserLayout>
  );
};

export default UserCourseDetails;
