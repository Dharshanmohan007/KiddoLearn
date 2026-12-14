import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  HelpCircle,
  Lock,
  Plus,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import CreateCourseModal from "../../components/Instructor/CreateCourseModal";
import LessonVideoUploader from "../../components/Instructor/LessonVideoUploader";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseCurriculumSection from "../../components/Admin/CourseCurriculumSection";
import { useAuth } from "../../context/AuthContext";
import { fetchInstructorCourseQuizzes } from "../../services/quizService";
import {
  buildCourseApiPayload,
  buildMediaPublicId,
  createChapterApi,
  deleteChapterApi,
  deleteInstructorCourseApi,
  fetchChapterByIdApi,
  fetchChaptersByCourseApi,
  fetchCourseById,
  fetchVideoByIdApi,
  fetchVideosByChapterApi,
  formatDurationFromSeconds,
  normalizeApiVideo,
  parseDurationToSeconds,
  resubmitCourseApi,
  syncCourseModerationStateApi,
  updateChapterApi,
  updateInstructorCourseApi,
  updateVideoApi,
} from "../../services/instructorApiService";
import {
  buildCourseModerationMetaResource,
  buildCourseResourcesWithModeration,
  buildVideoResourcesWithModeration,
} from "../../utils/lessonModerationHelpers";
import {
  getLessonVideoUrl,
  isCourseApproved,
} from "../../services/instructorCourseService";
import { deleteInstructorVideo } from "../../services/lessonVideoService";

const hydrateChaptersWithVideos = async (chapterList = []) => {
  const results = await Promise.all(
    chapterList.map(async (ch) => {
      const videos = await fetchVideosByChapterApi(ch.id);
      return {
        ...ch,
        lessons: videos,
      };
    })
  );
  return results;
};

const fetchCourseDetailsBundle = async (courseId, user) => {
  const [fetchedCourse, rawChapters] = await Promise.all([
    fetchCourseById(courseId, user),
    fetchChaptersByCourseApi(courseId),
  ]);
  const hydratedChapters = await hydrateChaptersWithVideos(rawChapters);
  return { fetchedCourse, hydratedChapters };
};

export const InstructorCourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Preview Video Modal
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);

  // Edit / Delete Course UI
  const [editCourseModalOpen, setEditCourseModalOpen] = useState(false);
  const [deleteCourseOpen, setDeleteCourseOpen] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState(false);
  const [resubmitting, setResubmitting] = useState(false);

  // Chapter Add / Edit Modal
  const [chapterDialog, setChapterDialog] = useState(null);
  const [savingChapter, setSavingChapter] = useState(false);

  // Lesson / Video Add / Edit Modal
  const [lessonDialog, setLessonDialog] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);
  const [lessonUploading, setLessonUploading] = useState(false);
  const lessonUploaderRef = useRef(null);

  const loadCourseAndChapters = async () => {
    if (!courseId) return;
    setLoading(true);
    setLoadError("");
    try {
      const { fetchedCourse, hydratedChapters } = await fetchCourseDetailsBundle(
        courseId,
        user
      );
      setCourse(fetchedCourse);
      setChapters(hydratedChapters);
    } catch (err) {
      setCourse(null);
      setChapters([]);
      setLoadError(err?.message || "Failed to load course details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!courseId) return undefined;
    let active = true;
    fetchCourseDetailsBundle(courseId, user)
      .then(({ fetchedCourse, hydratedChapters }) => {
        if (!active) return;
        setCourse(fetchedCourse);
        setChapters(hydratedChapters);
        setLoadError("");
      })
      .catch((err) => {
        if (!active) return;
        setCourse(null);
        setChapters([]);
        setLoadError(err?.message || "Failed to load course details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId, user]);

  const [courseQuizzes, setCourseQuizzes] = useState([]);

  useEffect(() => {
    if (!courseId) return undefined;
    let active = true;
    const loadQuizzes = () => {
      fetchInstructorCourseQuizzes(courseId)
        .then((list) => {
          if (active) setCourseQuizzes(list);
        })
        .catch(() => {});
    };
    loadQuizzes();
    window.addEventListener("focus", loadQuizzes);
    return () => {
      active = false;
      window.removeEventListener("focus", loadQuizzes);
    };
  }, [courseId]);

  const lessonQuizMap = useMemo(() => {
    const map = {};
    for (const q of courseQuizzes) {
      if (q.lesson) {
        const lId = q.lesson._id || q.lesson;
        map[lId] = q;
      }
    }
    return map;
  }, [courseQuizzes]);

  const hasCourseQuiz = useMemo(
    () => courseQuizzes.some((q) => q.scope === "course" || !q.lesson),
    [courseQuizzes]
  );

  const approved = isCourseApproved(course);

  const lessonModerationStats = useMemo(() => {
    let approvedCount = 0;
    let pendingCount = 0;
    let rejectedCount = 0;
    chapters.forEach((ch) => {
      (ch.lessons || []).forEach((lesson) => {
        const st = String(lesson.approvalStatus || "pending").toLowerCase();
        if (st === "approved") approvedCount += 1;
        else if (st === "rejected") rejectedCount += 1;
        else pendingCount += 1;
      });
    });
    return { approvedCount, pendingCount, rejectedCount };
  }, [chapters]);

  const isCourseLivePublished =
    approved &&
    ((course?.courseStatus || course?.status) === "published" ||
      lessonModerationStats.approvedCount > 0);

  const previewLessons = useMemo(() => {
    if (!course) return [];
    const list = chapters.flatMap((ch) =>
      (ch.lessons || [])
        .map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          duration: lesson.duration,
          videoUrl: getLessonVideoUrl(lesson) || lesson.videoUrl || "",
        }))
        .filter((l) => Boolean(l.videoUrl || l.id))
    );
    const introUrl = course.introVideo?.videoUrl || course.introVideo?.url;
    if (introUrl) {
      list.unshift({
        id: course.introVideo.id || "intro",
        isIntro: true,
        title: `Intro: ${course.introVideo.name || course.title}`,
        duration: course.introVideo.duration || "Intro",
        videoUrl: introUrl,
      });
    }
    return list;
  }, [course, chapters]);

  // Edit Full Course (PATCH /courses/:courseId)
  const mergeUpdatedCourse = (prev, updated) => {
    if (!updated) return prev;
    return {
      ...updated,
      chapters: prev?.chapters || updated.chapters || [],
      enrolledCount: prev?.enrolledCount ?? updated.enrolledCount ?? 0,
      lecturesCount: prev?.lecturesCount ?? updated.lecturesCount ?? 0,
      totalDuration: prev?.totalDuration ?? updated.totalDuration ?? 0,
      duration:
        updated.duration && updated.duration !== "Self-paced"
          ? updated.duration
          : prev?.duration || updated.duration,
    };
  };

  const handleEditCourseSubmit = async (modalData) => {
    if (!course) return;
    const nextStatus = isCourseLivePublished ? "published" : "draft";
    const metaResource = buildCourseModerationMetaResource(lessonModerationStats);
    const payload = buildCourseApiPayload(
      { ...modalData, _courseModerationResource: metaResource },
      nextStatus
    );
    const updated = await updateInstructorCourseApi(course.id, payload, user);
    setCourse((prev) => mergeUpdatedCourse(prev, updated));
    toast.success(`Updated "${updated?.title || modalData.heading}"!`);
  };

  const handleEditCourseDraft = async (modalData) => {
    if (!course) return;
    const nextStatus = isCourseLivePublished ? "published" : "draft";
    const metaResource = buildCourseModerationMetaResource(lessonModerationStats);
    const payload = buildCourseApiPayload(
      { ...modalData, _courseModerationResource: metaResource },
      nextStatus
    );
    const updated = await updateInstructorCourseApi(course.id, payload, user);
    setCourse((prev) => mergeUpdatedCourse(prev, updated));
    toast.info(`Saved updates to "${updated?.title || modalData.heading}".`);
  };

  const handleDeleteCourse = async () => {
    if (!course) return;
    setDeletingCourse(true);
    try {
      await deleteInstructorCourseApi(course.id);
      toast.success(`Deleted "${course.title}".`);
      navigate("/instructor/courses", { replace: true });
    } catch (err) {
      toast.error(err?.message || "Failed to delete course.");
    } finally {
      setDeletingCourse(false);
      setDeleteCourseOpen(false);
    }
  };

  // Chapter Handlers (POST/GET/PATCH/DELETE /lessons)
  const handleOpenAddChapter = () => {
    if (!approved) {
      toast.info("Admin approval is required before creating chapters.");
      return;
    }
    setChapterDialog({
      mode: "add",
      id: "",
      index: chapters.length,
      order: chapters.length + 1,
      title: "",
      price: "",
      resourceUrl: "",
    });
  };

  const handleOpenEditChapter = async (chapter, chapterIdx) => {
    const initialResUrl = chapter.resources?.[0]?.url || "";
    setChapterDialog({
      mode: "edit",
      id: chapter.id,
      index: chapterIdx,
      order: chapter.order || chapterIdx + 1,
      title: chapter.title || chapter.heading || "",
      price:
        chapter.price !== undefined && chapter.price !== null
          ? String(chapter.price)
          : "",
      resourceUrl: initialResUrl,
    });

    try {
      const latest = await fetchChapterByIdApi(chapter.id);
      if (latest) {
        setChapterDialog((prev) =>
          prev && prev.id === chapter.id
            ? {
                ...prev,
                title: latest.title || prev.title,
                price:
                  latest.price !== undefined && latest.price !== null
                    ? String(latest.price)
                    : prev.price,
                order: latest.order || prev.order,
                resourceUrl: latest.resources?.[0]?.url || prev.resourceUrl,
              }
            : prev
        );
      }
    } catch {
      // Keep current chapter values if single-item refresh fails
    }
  };

  const handleSaveChapter = async (e) => {
    e.preventDefault();
    if (!course || !chapterDialog) return;

    const cleanTitle = chapterDialog.title.trim();
    if (!cleanTitle) {
      toast.error("Chapter title is required.");
      return;
    }

    const rawPrice = String(chapterDialog.price ?? "").trim();
    const parsedPrice = Number(rawPrice);
    if (rawPrice === "" || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Chapter price is required.");
      return;
    }

    const cleanResourceUrl = String(chapterDialog.resourceUrl || "").trim();
    const resources = cleanResourceUrl
      ? [
          {
            url: cleanResourceUrl,
            publicId: buildMediaPublicId(cleanResourceUrl, "lessons/res"),
          },
        ]
      : [];

    setSavingChapter(true);
    try {
      if (chapterDialog.mode === "add") {
        const created = await createChapterApi({
          course: course.id,
          heading: cleanTitle,
          price: Math.max(0, parsedPrice),
          order: chapterDialog.order || chapters.length + 1,
          resources,
        });
        setChapters((prev) => [
          ...prev,
          { ...created, lessons: created.lessons || [] },
        ]);
        toast.success("Chapter added with pricing!");
      } else {
        const idx = chapterDialog.index;
        const existingLessons = chapters[idx]?.lessons || [];
        const updated = await updateChapterApi(chapterDialog.id, {
          heading: cleanTitle,
          price: Math.max(0, parsedPrice),
          order: chapterDialog.order || idx + 1,
          resources,
        });
        setChapters((prev) =>
          prev.map((ch, i) =>
            i === idx ? { ...updated, lessons: existingLessons } : ch
          )
        );
        toast.success("Chapter details & price updated!");
      }
      setChapterDialog(null);
    } catch (err) {
      toast.error(err?.message || "Failed to save chapter.");
    } finally {
      setSavingChapter(false);
    }
  };

  const handleDeleteChapter = async (chapter) => {
    try {
      await deleteChapterApi(chapter.id);
      const nextChapters = chapters
        .filter((ch) => ch.id !== chapter.id)
        .map((ch, idx) => ({
          ...ch,
          number: String(idx + 1).padStart(2, "0"),
        }));
      setChapters(nextChapters);
      syncCoursePublishStateFromChapters(nextChapters);
      toast.success(`Removed chapter "${chapter.title}"`);
    } catch (err) {
      toast.error(err?.message || "Failed to delete chapter.");
    }
  };

  // Lesson / Video Handlers (POST/GET/PATCH/DELETE /videos)
  const handleOpenAddLesson = (chapter, chapterIdx) => {
    if (!chapter) {
      toast.info("Please create a chapter first before adding lessons.");
      return;
    }
    if (!approved) {
      toast.info("Adding lessons/videos unlocks after course approval.");
      return;
    }
    setLessonDialog({
      mode: "add",
      chapterIdx,
      chapterId: chapter.id,
      lessonIdx: (chapter.lessons || []).length,
      order: (chapter.lessons || []).length + 1,
      id: "",
      title: "",
      description: "",
      duration: "",
      videoName: "",
      videoUrl: "",
      videoPublicId: "",
      resourceUrl: "",
      fileSize: "",
    });
  };

  const handleOpenEditLesson = async (chapter, chapterIdx, lesson, lessonIdx) => {
    setLessonDialog({
      mode: "edit",
      chapterIdx,
      chapterId: chapter.id,
      lessonIdx,
      order: lesson.order || lessonIdx + 1,
      id: lesson.id,
      title: lesson.title || lesson.heading || "",
      description: lesson.description || "",
      duration: lesson.duration || "",
      videoName: lesson.videoName || lesson.title || "",
      videoUrl: lesson.videoUrl || lesson.video?.url || "",
      videoPublicId: lesson.video?.publicId || "",
      resourceUrl: lesson.resources?.[0]?.url || "",
      fileSize: lesson.fileSize || "",
      approvalStatus: lesson.approvalStatus || "pending",
      rejectionReason: lesson.rejectionReason || "",
    });

    try {
      const latest = await fetchVideoByIdApi(lesson.id);
      if (latest) {
        setLessonDialog((prev) =>
          prev && prev.id === lesson.id
            ? {
                ...prev,
                title: latest.title || prev.title,
                description: latest.description || prev.description,
                duration: latest.duration || prev.duration,
                videoName: latest.videoName || latest.title || prev.videoName,
                videoUrl: latest.videoUrl || prev.videoUrl,
                videoPublicId: latest.video?.publicId || prev.videoPublicId,
                resourceUrl: latest.resources?.[0]?.url || prev.resourceUrl,
                order: latest.order || prev.order,
              }
            : prev
        );
      }
    } catch {
      // Keep current lesson state if single-item refresh fails
    }
  };

  const validateLessonMetadata = () => {
    if (!lessonDialog) return "Lesson dialog is closed.";
    if (!lessonDialog.title.trim()) return "Lesson title is required.";
    if (!lessonDialog.description.trim()) return "Lesson description is required.";
    const durationSeconds = parseDurationToSeconds(lessonDialog.duration);
    if (durationSeconds <= 0) {
      return "Valid lesson duration is required (e.g. 07:00 or 420).";
    }
    return null;
  };

  const syncCoursePublishStateFromChapters = (nextChapters) => {
    const hasApprovedLesson = nextChapters.some((ch) =>
      (ch.lessons || []).some(
        (l) => String(l.approvalStatus || "pending").toLowerCase() === "approved"
      )
    );
    const nextPublishStatus = approved && hasApprovedLesson ? "published" : "draft";
    const approvedCount = nextChapters.reduce(
      (sum, ch) =>
        sum +
        (ch.lessons || []).filter(
          (l) => String(l.approvalStatus || "pending").toLowerCase() === "approved"
        ).length,
      0
    );
    const pendingCount = nextChapters.reduce(
      (sum, ch) =>
        sum +
        (ch.lessons || []).filter(
          (l) => String(l.approvalStatus || "pending").toLowerCase() === "pending"
        ).length,
      0
    );
    const rejectedCount = nextChapters.reduce(
      (sum, ch) =>
        sum +
        (ch.lessons || []).filter(
          (l) => String(l.approvalStatus || "pending").toLowerCase() === "rejected"
        ).length,
      0
    );

    const courseSnapshot = course
      ? {
          ...course,
          status: nextPublishStatus,
          courseStatus: nextPublishStatus,
          approvedVideosCount: approvedCount,
          pendingVideosCount: pendingCount,
          rejectedVideosCount: rejectedCount,
          rawResources: buildCourseResourcesWithModeration(
            course.rawResources || course.resources || [],
            { approvedCount, pendingCount, rejectedCount }
          ),
        }
      : course;

    setCourse(courseSnapshot);
    if (course?.id) {
      syncCourseModerationStateApi({
        course: courseSnapshot,
        chapters: nextChapters,
        user,
      }).catch(() => {});
    }
  };

  const syncUploadedChapterVideos = async (targetChapterId, targetChapterIdx, fallbackVideo) => {
    try {
      const videos = await fetchVideosByChapterApi(targetChapterId);
      const nextChapters = chapters.map((ch, idx) =>
        idx === targetChapterIdx ? { ...ch, lessons: videos } : ch
      );
      setChapters(nextChapters);
      syncCoursePublishStateFromChapters(nextChapters);
    } catch {
      if (fallbackVideo) {
        const normalized = normalizeApiVideo(fallbackVideo, 0, targetChapterId);
        const nextChapters = chapters.map((ch, idx) => {
          if (idx !== targetChapterIdx) return ch;
          const existing = ch.lessons || [];
          const exists = existing.some((l) => l.id === normalized.id);
          return {
            ...ch,
            lessons: exists
              ? existing.map((l) => (l.id === normalized.id ? normalized : l))
              : [...existing, normalized],
          };
        });
        setChapters(nextChapters);
        syncCoursePublishStateFromChapters(nextChapters);
      }
    }
  };

  const handleLessonUploadComplete = async (uploadResult) => {
    if (!lessonDialog) return;
    const saved = uploadResult?.video;
    const savedId = saved?._id || saved?.id || lessonDialog.id;
    let updatedVideoPayload = saved;
    if (savedId) {
      const cleanResourceUrl = String(lessonDialog.resourceUrl || "").trim();
      const baseResources = cleanResourceUrl
        ? [
            {
              url: cleanResourceUrl,
              publicId: buildMediaPublicId(cleanResourceUrl, "videos/res"),
            },
          ]
        : [];
      try {
        updatedVideoPayload = await updateVideoApi(savedId, {
          resources: buildVideoResourcesWithModeration(baseResources, "pending", ""),
        });
      } catch {
        // Keep uploaded video record if metadata patch fails
      }
    }
    await syncUploadedChapterVideos(
      lessonDialog.chapterId,
      lessonDialog.chapterIdx,
      updatedVideoPayload
    );

    setLessonDialog((prev) =>
      prev
        ? {
            ...prev,
            mode: savedId ? "edit" : prev.mode,
            id: savedId || prev.id,
            approvalStatus: "pending",
            rejectionReason: "",
            videoName: saved?.videoName || saved?.heading || prev.title,
            videoUrl: saved?.video?.url || prev.videoUrl,
          }
        : prev
    );
  };

  const handleLessonVideoDeleted = (deletedVideoId) => {
    if (!lessonDialog) return;
    const nextChapters = chapters.map((ch, idx) => {
      if (idx !== lessonDialog.chapterIdx) return ch;
      const nextLessons = (ch.lessons || [])
        .filter((l) => l.id !== deletedVideoId)
        .map((l, lIdx) => ({
          ...l,
          number: String(lIdx + 1).padStart(2, "0"),
        }));
      return { ...ch, lessons: nextLessons };
    });
    setChapters(nextChapters);
    syncCoursePublishStateFromChapters(nextChapters);
    setLessonDialog((prev) =>
      prev
        ? {
            ...prev,
            mode: "add",
            id: "",
            videoName: "",
            videoUrl: "",
            videoPublicId: "",
            fileSize: "",
          }
        : prev
    );
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!lessonDialog || savingLesson || lessonUploading || lessonUploaderRef.current?.isBusy()) {
      return;
    }

    const validationError = validateLessonMetadata();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const cleanTitle = lessonDialog.title.trim();
    const cleanDescription = lessonDialog.description.trim();
    const durationSeconds = parseDurationToSeconds(lessonDialog.duration);
    const cleanResourceUrl = String(lessonDialog.resourceUrl || "").trim();
    const resources = cleanResourceUrl
      ? [
          {
            url: cleanResourceUrl,
            publicId: buildMediaPublicId(cleanResourceUrl, "videos/res"),
          },
        ]
      : [];

    setSavingLesson(true);
    try {
      if (lessonUploaderRef.current?.hasPendingFile()) {
        const result = await lessonUploaderRef.current.startUpload({
          heading: cleanTitle,
          description: cleanDescription,
          duration: durationSeconds,
          order: lessonDialog.order,
        });
        if (!result) return;

        const savedId = result?.video?._id || result?.video?.id;
        let savedPayload = result?.video;
        if (savedId) {
          savedPayload = await updateVideoApi(savedId, {
            resources: buildVideoResourcesWithModeration(resources, "pending", ""),
          });
        }
        await syncUploadedChapterVideos(
          lessonDialog.chapterId,
          lessonDialog.chapterIdx,
          savedPayload
        );
        setLessonDialog(null);
        return;
      }

      if (lessonDialog.mode === "edit" && lessonDialog.id) {
        const patchPayload = {
          heading: cleanTitle,
          description: cleanDescription,
          resources: buildVideoResourcesWithModeration(
            resources,
            lessonDialog.approvalStatus || "pending",
            lessonDialog.rejectionReason || ""
          ),
          duration: durationSeconds,
          order: lessonDialog.order,
        };

        const updated = await updateVideoApi(lessonDialog.id, patchPayload);
        const nextChapters = chapters.map((ch, idx) =>
          idx === lessonDialog.chapterIdx
            ? {
                ...ch,
                lessons: (ch.lessons || []).map((l, lIdx) =>
                  lIdx === lessonDialog.lessonIdx ? updated : l
                ),
              }
            : ch
        );
        setChapters(nextChapters);
        syncCoursePublishStateFromChapters(nextChapters);
        toast.success(`Updated lesson "${updated.title}"!`);
        setLessonDialog(null);
        return;
      }

      toast.error("Please select and upload an MP4, MOV, or WEBM video file.");
    } catch (err) {
      toast.error(err?.message || "Failed to save lesson.");
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (chapter, chapterIdx, lesson) => {
    try {
      await deleteInstructorVideo(lesson.id);
      const nextChapters = chapters.map((ch, idx) => {
        if (idx !== chapterIdx) return ch;
        const nextLessons = (ch.lessons || [])
          .filter((l) => l.id !== lesson.id)
          .map((l, lIdx) => ({
            ...l,
            number: String(lIdx + 1).padStart(2, "0"),
          }));
        return { ...ch, lessons: nextLessons };
      });
      setChapters(nextChapters);
      syncCoursePublishStateFromChapters(nextChapters);
      toast.success(`Removed lesson "${lesson.title}"`);
    } catch (err) {
      toast.error(err?.message || "Failed to delete lesson.");
    }
  };

  const handleOpenPreview = (lesson = null) => {
    const target = lesson || previewLessons[0];
    if (!target || (!target.videoUrl && !target.id)) {
      toast.info("Upload a lesson or intro video first to preview.");
      return;
    }
    setActiveLesson(target);
    setVideoModalOpen(true);
  };

  return (
    <InstructorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="flex min-w-0 flex-col space-y-4 p-3.5 sm:space-y-6 sm:p-6 lg:h-full lg:p-7">
        {/* Header Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/instructor" },
              { label: "Courses", to: "/instructor/courses" },
              { label: course?.title || "Course Details" },
            ]}
            backTo="/instructor/courses"
            backLabel="Back to Courses"
          />

          {course && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {approved && (
                isCourseLivePublished ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Published • Live to Students
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    {lessonModerationStats.pendingCount > 0
                      ? "Lessons Pending Admin Approval"
                      : "Auto-publishes when 1st lesson is approved"}
                  </span>
                )
              )}

              {/* {approved && (
                <button
                  type="button"
                  onClick={() => handleOpenAddLesson(chapters[0], 0)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#f0440a]" />
                  Add Lesson Video
                </button>
              )} */}

              {course?.id && (
                <a
                  href={`/instructor/courses/${course.id}/quiz`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold shadow-xs transition ${
                    hasCourseQuiz
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "border-slate-200 bg-white text-slate-700 hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#f0440a]" />
                  {hasCourseQuiz ? "Course Quiz" : "Add Course Quiz"}
                </a>
              )}

              {course.approvalStatus === "changes_requested" && (
                <button
                  type="button"
                  disabled={resubmitting}
                  onClick={async () => {
                    setResubmitting(true);
                    try {
                      await resubmitCourseApi(course.id);
                      setCourse((prev) =>
                        prev
                          ? {
                              ...prev,
                              approvalStatus: "pending",
                              rejectionReason: "",
                              correctionNote: "",
                            }
                          : prev
                      );
                      toast.success("Course resubmitted for admin approval!");
                    } catch (err) {
                      toast.error(err?.message || "Failed to resubmit course");
                    } finally {
                      setResubmitting(false);
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {resubmitting ? "Resubmitting..." : "Resubmit for Approval"}
                </button>
              )}

              <button
                type="button"
                onClick={() => setEditCourseModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#f0440a] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#cf3607]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Course
              </button>

              <button
                type="button"
                onClick={() => setDeleteCourseOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>

        {!loading && !loadError && course?.approvalStatus === "changes_requested" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">Admin Requested Changes</p>
                <p className="mt-0.5 text-amber-800">
                  {course.correctionNote ||
                    course.rejectionReason ||
                    "Please review and update your course details, then click Resubmit for Approval."}
                </p>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-1 flex-col items-center justify-center py-20 text-sm text-slate-400">
            <RefreshCw className="mb-2.5 h-6 w-6 animate-spin text-[#f0440a]" />
            Loading course details...
          </div>
        ) : loadError || !course ? (
          <div className="rounded-2xl border border-red-200 bg-red-50/60 p-10 text-center">
            {loadError ? (
              <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
            ) : (
              <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            )}
            <h1 className="headfont mt-3 text-lg font-bold text-slate-900">
              {loadError ? "Unable to load course" : "Course not found"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {loadError || "This course may have been removed."}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={loadCourseAndChapters}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
              <Link
                to="/instructor/courses"
                className="inline-flex items-center justify-center rounded-full bg-[#f0440a] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
              >
                Back to Courses
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
            {/* Left: Course Details Card */}
            <div className="min-w-0 lg:col-span-7 lg:h-full lg:overflow-y-auto lg:pr-1">
              <CourseDetailsSidebarCard
                course={{ ...course, chapters }}
                enableAdminInstructorLink={false}
                onPreviewClick={() => handleOpenPreview(previewLessons[0])}
              />
            </div>

            {/* Right: Course Curriculum with Chapter Prices & Videos */}
            <div className="min-w-0 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-1">
              <CourseCurriculumSection
                course={course}
                chapters={chapters}
                editable={approved}
                canEditVideos={approved}
                showLessonStatusTabs={false}
                showModerationStatus={true}
                approvalPendingMessage={
                  !approved
                    ? "Chapters will enable after admin approval of course"
                    : ""
                }
                emptyChaptersMessage={
                  !approved
                    ? "Chapters will enable after admin approval of course."
                    : ""
                }
                quizMap={lessonQuizMap}
                onAddChapter={handleOpenAddChapter}
                onEditChapter={handleOpenEditChapter}
                onDeleteChapter={handleDeleteChapter}
                onAddLesson={handleOpenAddLesson}
                onEditLesson={handleOpenEditLesson}
                onDeleteLesson={handleDeleteLesson}
                onPlayLesson={(lesson) =>
                  handleOpenPreview({
                    id: lesson.id,
                    title: lesson.title,
                    duration: lesson.duration,
                    videoUrl: getLessonVideoUrl(lesson) || lesson.videoUrl || "",
                  })
                }
              />
            </div>
          </div>
        )}
      </div>

      {/* Course Preview Modal */}
      <CourseVideoModal
        open={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        course={course}
        lessons={previewLessons}
        activeLesson={activeLesson || previewLessons[0]}
        onSelectLesson={setActiveLesson}
      />

      {/* Full Course Edit Popup */}
      <CreateCourseModal
        isOpen={editCourseModalOpen}
        onClose={() => setEditCourseModalOpen(false)}
        initialCourse={course}
        onSubmit={handleEditCourseSubmit}
        onSaveDraft={handleEditCourseDraft}
      />

      {/* Delete Course Confirmation Modal */}
      {deleteCourseOpen && course && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete course"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h2 className="headfont text-lg font-bold text-slate-900">
              Delete this course?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              This will permanently remove{" "}
              <strong className="text-slate-800">{course.title}</strong> along with
              its chapters and lessons.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deletingCourse}
                onClick={() => setDeleteCourseOpen(false)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingCourse}
                onClick={handleDeleteCourse}
                className="cursor-pointer rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-red-700 disabled:opacity-60"
              >
                {deletingCourse ? "Deleting..." : "Delete Course"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chapter Add / Edit Modal (POST/PATCH /lessons) */}
      {chapterDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit chapter details and price"
        >
          <form
            onSubmit={handleSaveChapter}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div>
              <h2 className="headfont text-lg font-bold text-slate-900">
                {chapterDialog.mode === "add"
                  ? "Add New Chapter"
                  : `Edit Chapter ${String(chapterDialog.index + 1).padStart(2, "0")}`}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Configure chapter name and chapter price. Mandatory fields are required.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Chapter Title *
              </label>
              <input
                type="text"
                required
                value={chapterDialog.title}
                onChange={(e) =>
                  setChapterDialog((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="e.g. Lesson 1: Introduction to Fractions"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Chapter Price (₹) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={chapterDialog.price}
                onChange={(e) =>
                  setChapterDialog((prev) => ({
                    ...prev,
                    price: e.target.value,
                  }))
                }
                placeholder="e.g. 199"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Chapter Notes / Resource URL
              </label>
              <input
                type="url"
                value={chapterDialog.resourceUrl || ""}
                onChange={(e) =>
                  setChapterDialog((prev) => ({
                    ...prev,
                    resourceUrl: e.target.value,
                  }))
                }
                placeholder="https://res.cloudinary.com/.../notes.pdf"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={savingChapter}
                onClick={() => setChapterDialog(null)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingChapter}
                className="cursor-pointer rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#cf3607] disabled:opacity-60"
              >
                {savingChapter
                  ? "Saving..."
                  : chapterDialog.mode === "add"
                    ? "Add Chapter"
                    : "Save Chapter"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lesson Add / Edit Modal (POST/PATCH /videos) */}
      {lessonDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit lesson details and video"
        >
          <form
            onSubmit={handleSaveLesson}
            className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div>
              <h2 className="headfont text-lg font-bold text-slate-900">
                {lessonDialog.mode === "add"
                  ? "Add Lesson Video"
                  : `Edit Lesson ${String(lessonDialog.lessonIdx + 1).padStart(2, "0")}`}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Chapter:{" "}
                <strong className="text-slate-700">
                  {chapters[lessonDialog.chapterIdx]?.title}
                </strong>
              </p>
            </div>

            {lessonDialog.mode === "add" &&
              (chapters[lessonDialog.chapterIdx]?.lessons || []).length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Select Topic from Course Content
                  </label>
                  <select
                    value={lessonDialog.id || ""}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      if (!selectedId) {
                        setLessonDialog((prev) => ({
                          ...prev,
                          id: null,
                          title: "",
                          description: "",
                        }));
                        return;
                      }
                      const topic = (
                        chapters[lessonDialog.chapterIdx]?.lessons || []
                      ).find((t) => t.id === selectedId);
                      if (topic) {
                        setLessonDialog((prev) => ({
                          ...prev,
                          id: topic.id,
                          title: topic.title || prev.title,
                          description: topic.description || prev.description,
                          order: topic.order || prev.order,
                        }));
                      }
                    }}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#f0440a] focus:bg-white"
                  >
                    <option value="">+ Create new topic</option>
                    {(chapters[lessonDialog.chapterIdx]?.lessons || []).map(
                      (topic) => (
                        <option key={topic.id} value={topic.id}>
                          {topic.title}
                          {!topic.videoName && !topic.videoUrl
                            ? " (No video yet)"
                            : ""}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Lesson Title *
              </label>
              <input
                type="text"
                required
                value={lessonDialog.title}
                onChange={(e) =>
                  setLessonDialog((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="e.g. Part 1: What is a Fraction?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Description *
              </label>
              <textarea
                required
                rows={2}
                value={lessonDialog.description}
                onChange={(e) =>
                  setLessonDialog((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Visual explanation of numerators and denominators."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <LessonVideoUploader
              key={`${lessonDialog.mode}-${lessonDialog.id || lessonDialog.chapterId}`}
              uploaderRef={lessonUploaderRef}
              lessonId={lessonDialog.chapterId}
              videoId={lessonDialog.id || null}
              existingVideo={
                lessonDialog.id &&
                Boolean(
                  lessonDialog.videoUrl ||
                    lessonDialog.videoPublicId ||
                    (lessonDialog.fileSize && lessonDialog.fileSize !== "0 B")
                )
                  ? {
                      id: lessonDialog.id,
                      heading: lessonDialog.title,
                      videoName: lessonDialog.videoName,
                      fileSize: lessonDialog.fileSize,
                    }
                  : null
              }
              metadata={{
                heading: lessonDialog.title.trim(),
                description: lessonDialog.description.trim(),
                duration: parseDurationToSeconds(lessonDialog.duration),
                order: lessonDialog.order,
              }}
              onValidateMetadata={validateLessonMetadata}
              onDurationDetected={(seconds) => {
                if (seconds > 0) {
                  setLessonDialog((prev) =>
                    prev
                      ? {
                          ...prev,
                          duration:
                            prev.duration || formatDurationFromSeconds(seconds),
                        }
                      : prev
                  );
                }
              }}
              onUploadingChange={setLessonUploading}
              onUploadComplete={handleLessonUploadComplete}
              onDeleteComplete={handleLessonVideoDeleted}
              disabled={savingLesson}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Duration *
                </label>
                <input
                  type="text"
                  required
                  value={lessonDialog.duration}
                  onChange={(e) =>
                    setLessonDialog((prev) => ({
                      ...prev,
                      duration: e.target.value,
                    }))
                  }
                  placeholder="e.g. 07:00 or 420"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#f0440a]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Lesson Order
                </label>
                <input
                  type="number"
                  min={1}
                  value={lessonDialog.order}
                  onChange={(e) =>
                    setLessonDialog((prev) => ({
                      ...prev,
                      order: Number(e.target.value) || 1,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#f0440a]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Worksheet / Resource URL
              </label>
              <input
                type="url"
                value={lessonDialog.resourceUrl || ""}
                onChange={(e) =>
                  setLessonDialog((prev) => ({
                    ...prev,
                    resourceUrl: e.target.value,
                  }))
                }
                placeholder="https://res.cloudinary.com/.../worksheet.pdf"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-[#f0440a]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={savingLesson || lessonUploading}
                onClick={() => setLessonDialog(null)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingLesson || lessonUploading}
                className="cursor-pointer rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#cf3607] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingLesson || lessonUploading
                  ? "Uploading & Saving..."
                  : lessonDialog.mode === "add"
                    ? "Upload & Add Lesson"
                    : "Save Lesson"}
              </button>
            </div>
          </form>
        </div>
      )}
    </InstructorLayout>
  );
};

export default InstructorCourseDetails;
