import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Bookmark,
  Clock,
  Loader2,
  MessageSquare,
  Play,
  Star,
} from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import UnpurchasedCourseDetailsView from "../../components/User/UnpurchasedCourseDetailsView";
import PurchasedCourseDetailsView from "../../components/User/PurchasedCourseDetailsView";
import CourseUnlockModal from "../../components/User/CourseUnlockModal";
import CoursePaymentModal from "../../components/User/CoursePaymentModal";
import CourseFeedbackModal from "../../components/User/CourseFeedbackModal";
import SucessPopup from "../../components/common/SucessPopup";
import { isPrivateLessonVideo } from "../../services/lessonVideoService";
import { getLessonVideoUrl } from "../../services/instructorCourseService";
import {
  createTransactionApi,
  fetchMyFeedbackApi,
  fetchMyTransactionsApi,
  fetchStudentCourseDetailApi,
  fetchStudentCourseProgressApi,
  formatLastWatchedTime,
  formatStoppedTimestamp,
  isMongoObjectId,
  toggleSaveCourseApi,
  updateStudentVideoProgressApi,
  updateTransactionStatusApi,
} from "../../services/studentApiService";
import { useAuth } from "../../context/AuthContext";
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
  const [savedIds, setSavedIds] = useState([]);
  const [apiCourse, setApiCourse] = useState(null);
  const [apiEnrollment, setApiEnrollment] = useState(null);
  const [apiResume, setApiResume] = useState({ prevVideoId: null, nextVideoId: null });
  const [apiWatchSnapshot, setApiWatchSnapshot] = useState({
    watchedIds: [],
    lessonTimestamps: {},
  });
  const [loadingApiCourse, setLoadingApiCourse] = useState(isApiCourseId);
  const [isHeroPlaying, setIsHeroPlaying] = useState(false);
  const [unlockModalState, setUnlockModalState] = useState(null);
  const [initiatingPayment, setInitiatingPayment] = useState(false);
  const [paymentModalState, setPaymentModalState] = useState(null);
  const [paymentSubmittingAction, setPaymentSubmittingAction] = useState(null);
  const [paymentErrorMessage, setPaymentErrorMessage] = useState("");
  const [pendingTransactions, setPendingTransactions] = useState([]);
  const [myCourseFeedback, setMyCourseFeedback] = useState(null);
  const [checkingFeedback, setCheckingFeedback] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(null);

  useEffect(() => {
    if (!isApiCourseId) return undefined;
    let active = true;
    Promise.all([
      fetchStudentCourseDetailApi(courseId, user),
      user ? fetchMyTransactionsApi({ status: "pending" }).catch(() => []) : Promise.resolve([]),
      user ? fetchMyFeedbackApi().catch(() => []) : Promise.resolve([]),
    ])
      .then(([{ course: fetchedCourse, progressData }, pendingList, myFeedbackList]) => {
        if (!active) return;
        const snapshot = buildApiProgressSnapshot(progressData);
        const enrollment = progressData?.enrollment || null;
        const resumeMeta = progressData?.resume || { prevVideoId: null, nextVideoId: null };
        const coursePending = Array.isArray(pendingList)
          ? pendingList.filter(
              (tx) => String(tx?.course?._id || tx?.course || "") === String(courseId)
            )
          : [];
        const matchedFeedback = Array.isArray(myFeedbackList)
          ? myFeedbackList.find(
              (fb) => String(fb?.course?._id || fb?.course || "") === String(courseId)
            ) || null
          : null;

        setApiCourse(fetchedCourse);
        setApiEnrollment(enrollment);
        setApiResume(resumeMeta);
        setApiWatchSnapshot(snapshot);
        setPendingTransactions(coursePending);
        setMyCourseFeedback(matchedFeedback);

        if (fetchedCourse?.isSaved) {
          setSavedIds([fetchedCourse.id]);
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

  const course = isApiCourseId ? apiCourse : null;

  const chapters = useMemo(() => {
    const baseChapters = normalizeCourseChapters(course);
    if (!course) return [];
    const isCourseFree = Number(course?.price ?? course?.fee ?? 0) === 0;
    return baseChapters.map((ch) => ({
      ...ch,
      lessons: (ch.lessons || []).map((lesson) => ({
        ...lesson,
        free: Boolean(lesson.free) || isCourseFree || Number(ch.price ?? 0) === 0,
      })),
    }));
  }, [course]);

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

  const [selectedLessonId, setSelectedLessonId] = useState(null);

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
      : getLessonVideoUrl(activeLesson) || ""
    : "";

  const activeResumeLessons = apiWatchSnapshot.lessonTimestamps;
  const activeStopInfo = activeLesson
    ? activeResumeLessons?.[activeLesson.id] || null
    : null;
  const activeStoppedSeconds = Number(activeStopInfo?.stoppedAt) || 0;
  const activeStoppedWhen = activeStopInfo?.updatedAt
    ? formatLastWatchedTime(activeStopInfo.updatedAt)
    : "";

  const videoRef = useRef(null);
  const pendingSeekRef = useRef(null);
  const initialSeekAppliedForRef = useRef(null);
  const lastSavedSecRef = useRef(-1);
  const lastApiSyncSecRef = useRef(-10);
  const purchasingRef = useRef(false);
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
        !videoEl.ended &&
        isMongoObjectId(lId)
      ) {
        updateStudentVideoProgressApi(lId, {
          watchedSeconds: videoEl.currentTime,
        }).catch(() => {});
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
  const effectivePurchasedChapterIds = useMemo(
    () =>
      (apiEnrollment?.unlockedLessons || []).map((id) =>
        String(id?._id || id)
      ),
    [apiEnrollment]
  );
  const isEnrolled = course ? apiEnrollment?.accessType === "full" : false;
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
    return Number.isFinite(digits) && digits >= 0 ? digits : 0;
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
        setApiResume(progressData.resume || { prevVideoId: null, nextVideoId: null });
        setApiWatchSnapshot(buildApiProgressSnapshot(progressData));
      }
    } catch {
      // Keep optimistic enrollment state if refresh fails
    }
  };

  const visiblePendingTransactions = useMemo(() => {
    if (!course || isEnrolled) return [];
    const unlockedSet = new Set(effectivePurchasedChapterIds);
    return pendingTransactions.filter((tx) => {
      if (tx.itemType === "lesson") {
        const lid = String(tx?.lesson?._id || tx?.lesson || "");
        return lid && !unlockedSet.has(lid);
      }
      return tx.itemType === "course";
    });
  }, [course, isEnrolled, effectivePurchasedChapterIds, pendingTransactions]);

  const activePendingTransaction = useMemo(() => {
    if (!unlockModalState || !visiblePendingTransactions.length) return null;
    if (unlockModalState.mode === "course") {
      return visiblePendingTransactions.find((tx) => tx.itemType === "course") || null;
    }
    const targetChapterId = String(unlockModalState.chapter?.id || "");
    return (
      visiblePendingTransactions.find(
        (tx) =>
          tx.itemType === "lesson" &&
          String(tx?.lesson?._id || tx?.lesson || "") === targetChapterId
      ) || null
    );
  }, [unlockModalState, visiblePendingTransactions]);

  const refreshCoursePendingTransactions = async (targetCourseId) => {
    if (!targetCourseId || !user) {
      setPendingTransactions([]);
      return [];
    }
    try {
      const list = await fetchMyTransactionsApi({ status: "pending" });
      const matched = list.filter(
        (tx) => String(tx?.course?._id || tx?.course || "") === String(targetCourseId)
      );
      setPendingTransactions(matched);
      return matched;
    } catch {
      return [];
    }
  };

  const handleStartPayment = async ({
    itemType,
    chapter = null,
    lesson = null,
    paymentMethod = "upi",
  }) => {
    if (!course || purchasingRef.current) return;
    purchasingRef.current = true;
    setInitiatingPayment(true);
    setPaymentErrorMessage("");

    try {
      const tx = await createTransactionApi({
        itemType,
        courseId: course.id,
        lessonId: itemType === "lesson" ? chapter?.id : null,
        paymentMethod,
        currency: "INR",
      });
      if (!tx) {
        toast.error("Unable to initialize payment transaction.");
        return;
      }
      const targetLesson =
        lesson || unlockModalState?.lesson || chapter?.lessons?.[0] || null;
      setUnlockModalState(null);
      setPaymentModalState({
        transaction: tx,
        itemType,
        chapter,
        lesson: targetLesson,
        method: paymentMethod,
      });
      await refreshCoursePendingTransactions(course.id);
    } catch (err) {
      toast.error(err?.message || "Failed to initiate payment.");
    } finally {
      setInitiatingPayment(false);
      purchasingRef.current = false;
    }
  };

  const handleCompleteChapterPurchase = async (chapter) => {
    if (!chapter) return;
    await handleStartPayment({
      itemType: "lesson",
      chapter,
      lesson: unlockModalState?.lesson || chapter.lessons?.[0] || null,
    });
  };

  const handleCompleteCoursePurchase = async () => {
    await handleStartPayment({
      itemType: "course",
      chapter: null,
      lesson: null,
    });
  };

  const handleResumePendingPayment = (pendingTx) => {
    if (!pendingTx || !course) return;
    const matchedChapter =
      pendingTx.itemType === "lesson"
        ? chapters.find(
            (ch) =>
              String(ch.id) ===
              String(pendingTx?.lesson?._id || pendingTx?.lesson || "")
          ) || unlockModalState?.chapter || null
        : null;
    const targetLesson =
      unlockModalState?.lesson || matchedChapter?.lessons?.[0] || null;
    setUnlockModalState(null);
    setPaymentErrorMessage("");
    setPaymentModalState({
      transaction: pendingTx,
      itemType: pendingTx.itemType === "lesson" ? "lesson" : "course",
      chapter: matchedChapter,
      lesson: targetLesson,
      method: pendingTx.paymentMethod || "upi",
    });
  };

  const handlePaymentSuccess = async (tx) => {
    if (!tx || !course || paymentSubmittingAction) return;
    setPaymentSubmittingAction("success");
    setPaymentErrorMessage("");

    try {
      const res = await updateTransactionStatusApi(tx._id || tx.id, {
        status: "success",
      });
      if (res?.enrollment) {
        setApiEnrollment(res.enrollment);
      }
      await Promise.all([
        refreshApiEnrollmentState(course.id),
        refreshCoursePendingTransactions(course.id),
      ]);

      const completedType = paymentModalState?.itemType;
      const completedChapter = paymentModalState?.chapter;
      const targetLesson = paymentModalState?.lesson || null;

      setPaymentModalState(null);
      if (completedType === "lesson" && completedChapter) {
        if (targetLesson) {
          handleSelectLesson(targetLesson, false);
        }
        setPurchaseSuccess({
          title: "Chapter Unlocked Successfully!",
          message: `You unlocked "${completedChapter.title}" in "${course.title}". Start watching all lessons in this chapter right away.`,
          buttonText: isMyLearningView ? "Start Watching" : "Go to My Learning",
          to: `/student/my-learning/${course.id}`,
          targetLesson,
        });
      } else {
        setPurchaseSuccess({
          title: "Course Purchased Successfully!",
          message: `Full lifetime access to "${course.title}" has been added to My Learning. Happy learning!`,
          buttonText: isMyLearningView ? "Continue Learning" : "Start Learning",
          to: `/student/my-learning/${course.id}`,
          targetLesson: null,
        });
      }
    } catch (err) {
      const msg = err?.message || "Failed to confirm payment.";
      setPaymentErrorMessage(msg);
      toast.error(msg);
    } finally {
      setPaymentSubmittingAction(null);
    }
  };

  const handlePaymentFailure = async (tx) => {
    if (!tx || !course || paymentSubmittingAction) return;
    setPaymentSubmittingAction("failed");
    setPaymentErrorMessage("");

    const reason = "Payment rejected or declined during gateway checkout.";
    try {
      const res = await updateTransactionStatusApi(tx._id || tx.id, {
        status: "failed",
        failureReason: reason,
      });
      const updatedTx = res?.transaction || {
        ...tx,
        status: "failed",
        failureReason: reason,
      };
      setPaymentModalState((prev) =>
        prev ? { ...prev, transaction: updatedTx } : prev
      );
      await refreshCoursePendingTransactions(course.id);
      toast.error("Payment failed. Your access remains locked.");
    } catch (err) {
      const msg = err?.message || "Failed to update failed payment status.";
      setPaymentErrorMessage(msg);
      toast.error(msg);
    } finally {
      setPaymentSubmittingAction(null);
    }
  };

  const handlePaymentPending = async (tx) => {
    if (!tx || !course || paymentSubmittingAction) return;
    setPaymentSubmittingAction("pending");
    setPaymentErrorMessage("");

    try {
      await refreshCoursePendingTransactions(course.id);
      setPaymentModalState(null);
      toast.info(
        `Payment kept as Pending (${tx.transactionRef || "Pending"}). Complete payment anytime to unlock access.`
      );
    } finally {
      setPaymentSubmittingAction(null);
    }
  };

  const handleRetryPayment = async (paymentMethod) => {
    if (!paymentModalState || !course || paymentSubmittingAction) return;
    setPaymentSubmittingAction("retry");
    setPaymentErrorMessage("");

    try {
      const tx = await createTransactionApi({
        itemType: paymentModalState.itemType,
        courseId: course.id,
        lessonId:
          paymentModalState.itemType === "lesson"
            ? paymentModalState.chapter?.id
            : null,
        paymentMethod: paymentMethod || paymentModalState.method || "upi",
        currency: "INR",
      });
      if (!tx) {
        setPaymentErrorMessage("Unable to create retry transaction.");
        return;
      }
      setPaymentModalState((prev) =>
        prev
          ? {
              ...prev,
              transaction: tx,
              method: paymentMethod || prev.method || "upi",
            }
          : prev
      );
      await refreshCoursePendingTransactions(course.id);
    } catch (err) {
      const msg = err?.message || "Failed to retry payment.";
      setPaymentErrorMessage(msg);
      toast.error(msg);
    } finally {
      setPaymentSubmittingAction(null);
    }
  };

  useEffect(() => {
    if (!courseId || !user) return undefined;
    const onFocus = () => {
      refreshProgressFromApi(courseId);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [courseId, user]);

  const progress = useMemo(() => {
    const validIds = new Set(allLessons.map((l) => l.id));
    const watchedIds = apiWatchSnapshot.watchedIds.filter((id) =>
      validIds.has(id)
    );
    const totalCount = allLessons.length || Number(apiEnrollment?.totalVideosCount) || 0;
    const watchedCount = watchedIds.length || Number(apiEnrollment?.completedVideosCount) || 0;
    const percentage =
      apiEnrollment && typeof apiEnrollment.progressPercentage === "number"
        ? apiEnrollment.progressPercentage
        : allLessons.length > 0
          ? Math.round((watchedIds.length / allLessons.length) * 100)
          : 0;
    return {
      watchedIds,
      watchedCount,
      totalCount,
      percentage,
      isCompleted:
        apiEnrollment?.status === "completed" || percentage >= 100,
      isWatched: watchedCount > 0 || percentage > 0,
    };
  }, [allLessons, apiWatchSnapshot, apiEnrollment]);

  const isCourseCompleted =
    Boolean(apiEnrollment) &&
    progress.totalCount > 0 &&
    progress.percentage >= 100;

  const handleOpenFeedbackModal = async () => {
    if (!course || !isCourseCompleted) {
      toast.info("Complete 100% of this course before giving feedback.");
      return;
    }
    setFeedbackModalOpen(true);
    if (user) {
      setCheckingFeedback(true);
      try {
        const myFeedbackList = await fetchMyFeedbackApi();
        const matched = myFeedbackList.find(
          (fb) => String(fb?.course?._id || fb?.course || "") === String(course.id)
        );
        setMyCourseFeedback(matched || null);
      } catch {
        // Keep current cached state if refresh fails
      } finally {
        setCheckingFeedback(false);
      }
    }
  };

  const handleFeedbackSubmitted = (result) => {
    if (result?.feedback) {
      setMyCourseFeedback(result.feedback);
    }
    if (result?.courseRatingSummary) {
      setApiCourse((prev) =>
        prev
          ? {
              ...prev,
              rating: Number(result.courseRatingSummary.averageRating) || 0,
              reviewCount: Number(result.courseRatingSummary.ratingsCount) || 0,
              reviewsCount: Number(result.courseRatingSummary.ratingsCount) || 0,
            }
          : prev
      );
    }
  };

  const { prevLessonTarget, nextLessonTarget } = useMemo(() => {
    if (!allLessons.length) {
      return { prevLessonTarget: null, nextLessonTarget: null };
    }
    if (apiResume.prevVideoId || apiResume.nextVideoId) {
      const prevMatch = apiResume.prevVideoId
        ? allLessons.find((l) => l.id === String(apiResume.prevVideoId)) || null
        : null;
      const nextMatch = apiResume.nextVideoId
        ? allLessons.find((l) => l.id === String(apiResume.nextVideoId)) || null
        : null;
      if (prevMatch || nextMatch) {
        return { prevLessonTarget: prevMatch, nextLessonTarget: nextMatch };
      }
    }
    return {
      prevLessonTarget: currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : null,
      nextLessonTarget:
        currentLessonIndex >= 0 && currentLessonIndex < allLessons.length - 1
          ? allLessons[currentLessonIndex + 1]
          : null,
    };
  }, [allLessons, apiResume, currentLessonIndex]);

  const persistVideoPosition = (
    videoEl,
    forceStateSync = true,
    isPeriodicUpdate = false
  ) => {
    if (!course || !activeLesson || !videoEl) return;
    const sec = Math.floor(videoEl.currentTime || 0);
    if (sec <= 0 || videoEl.ended) return;

    lastSavedSecRef.current = sec;

    if (isMongoObjectId(activeLesson.id)) {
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
        })
          .then((res) => {
            if (res?.enrollment) setApiEnrollment(res.enrollment);
            if (res?.prevVideoId !== undefined || res?.nextVideoId !== undefined) {
              setApiResume({
                prevVideoId: res.prevVideoId || null,
                nextVideoId: res.nextVideoId || null,
              });
            }
          })
          .catch(() => {});
      }
    }
  };

  const handleVideoLoadedMetadata = (e) => {
    const vid = e.currentTarget;
    const pending = pendingSeekRef.current;
    const seekTime =
      pending && pending.lessonId === activeLesson?.id
        ? pending.time
        : initialSeekAppliedForRef.current !== activeLesson?.id &&
            activeStoppedSeconds > 0
          ? activeStoppedSeconds
          : 0;
    if (seekTime > 0 && Number.isFinite(vid.duration)) {
      const target = Math.min(seekTime, Math.max(0, vid.duration - 1));
      if (target > 0) {
        vid.currentTime = target;
      }
      pendingSeekRef.current = null;
      initialSeekAppliedForRef.current = activeLesson?.id || null;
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
    if (!course || !activeLesson || !isMongoObjectId(activeLesson.id)) return;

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
    })
      .then((res) => {
        if (res?.enrollment) setApiEnrollment(res.enrollment);
        if (res?.prevVideoId !== undefined || res?.nextVideoId !== undefined) {
          setApiResume({
            prevVideoId: res.prevVideoId || null,
            nextVideoId: res.nextVideoId || null,
          });
        }
      })
      .catch(() => {});
    toast.success(`Completed "${activeLesson.title}"`);
  };

  const handleSelectLesson = (lesson, autoPlay = true) => {
    if (!course || !lesson) return;
    if (videoRef.current && activeLesson && videoRef.current.currentTime > 1) {
      persistVideoPosition(videoRef.current, false, false);
    }

    const savedSec = Number(apiWatchSnapshot.lessonTimestamps?.[lesson.id]?.stoppedAt) || 0;
    pendingSeekRef.current =
      savedSec > 0 ? { lessonId: lesson.id, time: savedSec } : null;
    lastSavedSecRef.current = savedSec;
    lastApiSyncSecRef.current = savedSec;

    setSelectedLessonId(lesson.id);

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
    lastSavedSecRef.current = 0;
    lastApiSyncSecRef.current = 0;
    pendingSeekRef.current = null;
    if (isMongoObjectId(activeLesson.id)) {
      setApiWatchSnapshot((prev) => {
        const nextTimestamps = { ...prev.lessonTimestamps };
        delete nextTimestamps[activeLesson.id];
        return { ...prev, lessonTimestamps: nextTimestamps };
      });
      updateStudentVideoProgressApi(activeLesson.id, {
        watchedSeconds: 0,
      }).catch(() => {});
    }
    videoRef.current.play?.().catch(() => {});
  };

  const handleToggleSave = async () => {
    if (!course) return;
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
    if (!course || !isMongoObjectId(lesson.id)) return;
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
    })
      .then((res) => {
        if (res?.enrollment) {
          setApiEnrollment(res.enrollment);
        }
      })
      .catch(() => {});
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
              {isCourseCompleted && (
                <button
                  type="button"
                  onClick={handleOpenFeedbackModal}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold shadow-xs transition ${
                    myCourseFeedback
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  }`}
                >
                  {myCourseFeedback ? (
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  ) : (
                    <MessageSquare className="h-3.5 w-3.5 text-[#f0440a]" />
                  )}
                  {myCourseFeedback
                    ? `Feedback (${myCourseFeedback.rating}/5)`
                    : "Give Feedback"}
                </button>
              )}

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

        {visiblePendingTransactions.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                You have{" "}
                <strong>{visiblePendingTransactions.length} pending payment</strong>{" "}
                (Ref: {visiblePendingTransactions[0].transactionRef || "Pending"}) for this course.
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleResumePendingPayment(visiblePendingTransactions[0])}
              className="cursor-pointer rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-amber-600"
            >
              Complete Payment
            </button>
          </div>
        )}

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
            hasPrevLesson={Boolean(prevLessonTarget)}
            hasNextLesson={Boolean(nextLessonTarget)}
            onPrevLesson={
              prevLessonTarget ? () => handleSelectLesson(prevLessonTarget, true) : undefined
            }
            onNextLesson={
              nextLessonTarget ? () => handleSelectLesson(nextLessonTarget, true) : undefined
            }
            isCourseCompleted={isCourseCompleted}
            myFeedback={myCourseFeedback}
            onOpenFeedback={handleOpenFeedbackModal}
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
        pendingTransaction={activePendingTransaction}
        initiatingPayment={initiatingPayment}
        onResumePending={handleResumePendingPayment}
        onClose={() => {
          if (!initiatingPayment) {
            setUnlockModalState(null);
          }
        }}
        onPurchaseChapter={handleCompleteChapterPurchase}
        onPurchaseCourse={handleCompleteCoursePurchase}
      />

      {/* Payment Gateway Checkout Modal (Success / Failure / Pending) */}
      <CoursePaymentModal
        open={Boolean(paymentModalState)}
        transaction={paymentModalState?.transaction || null}
        course={course}
        chapter={paymentModalState?.chapter || null}
        itemType={paymentModalState?.itemType || "course"}
        selectedMethod={paymentModalState?.method || "upi"}
        onSelectMethod={(method) =>
          setPaymentModalState((prev) => (prev ? { ...prev, method } : prev))
        }
        submittingAction={paymentSubmittingAction}
        errorMessage={paymentErrorMessage}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentFailure={handlePaymentFailure}
        onPaymentPending={handlePaymentPending}
        onRetryPayment={handleRetryPayment}
        onClose={() => {
          if (!paymentSubmittingAction) {
            setPaymentModalState(null);
            setPaymentErrorMessage("");
          }
        }}
      />

      {/* 100% Completed Course Feedback Modal */}
      <CourseFeedbackModal
        open={feedbackModalOpen}
        course={course}
        isCompleted={isCourseCompleted}
        existingFeedback={myCourseFeedback}
        checkingExisting={checkingFeedback}
        onSyncExisting={(existing) => setMyCourseFeedback(existing || null)}
        onSubmitted={handleFeedbackSubmitted}
        onClose={() => setFeedbackModalOpen(false)}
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
