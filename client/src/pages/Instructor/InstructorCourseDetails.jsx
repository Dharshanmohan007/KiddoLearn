import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Edit3,
  Film,
  Lock,
  Plus,
  Send,
  Upload,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import CreateCourseModal from "../../components/Instructor/CreateCourseModal";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseCurriculumSection from "../../components/Admin/CourseCurriculumSection";
import { useAuth } from "../../context/AuthContext";
import {
  createCourseFromModal,
  extractVideoMetadata,
  getApprovalStatus,
  getInstructorCourseById,
  getLessonVideoUrl,
  isCourseApproved,
  registerSessionVideoUrl,
  saveInstructorCourse,
  submitInstructorCourseForApproval,
} from "../../services/instructorCourseService";
import { normalizeCourseChapters } from "../../utils/courseDetailsHelpers";

const DEFAULT_PREVIEW_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export const InstructorCourseDetails = () => {
  const { courseId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const [course, setCourse] = useState(() => {
    return (
      getInstructorCourseById(courseId, user) ||
      (location.state?.course?.id === courseId ? location.state.course : null)
    );
  });

  // Preview Video Modal
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);

  // Edit Full Course Modal (CreateCourseModal reused cleanly)
  const [editCourseModalOpen, setEditCourseModalOpen] = useState(false);

  // Chapter Add / Edit Modal (includes Chapter Price)
  const [chapterDialog, setChapterDialog] = useState(null); // { mode: 'add'|'edit', index, title, price }

  // Lesson Add / Edit Modal
  const [lessonDialog, setLessonDialog] = useState(null); // { mode: 'add'|'edit', chapterIdx, lessonIdx, id, title, duration, videoName, videoUrl, fileSize, objectUrl, free }
  const [readingVideo, setReadingVideo] = useState(false);

  const approved = isCourseApproved(course);
  const statusKey = getApprovalStatus(course);

  const chapters = useMemo(() => normalizeCourseChapters(course), [course]);

  const previewLessons = useMemo(() => {
    if (!course) return [];
    const list = chapters.flatMap((ch) =>
      (ch.lessons || []).map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        duration: lesson.duration,
        videoUrl: getLessonVideoUrl(lesson) || DEFAULT_PREVIEW_VIDEO,
      }))
    );
    if (course.introVideo?.name) {
      list.unshift({
        id: course.introVideo.id || "intro",
        title: `Intro: ${course.introVideo.name}`,
        duration: course.introVideo.duration || "02:30",
        videoUrl:
          getLessonVideoUrl(course.introVideo) || DEFAULT_PREVIEW_VIDEO,
      });
    }
    return list.length > 0
      ? list
      : [
          {
            id: "preview",
            title: course.title,
            duration: course.duration || "04:20",
            videoUrl: DEFAULT_PREVIEW_VIDEO,
          },
        ];
  }, [course, chapters]);

  const persistCurriculum = (nextChapters, successMessage) => {
    if (!course) return;
    const curriculumPayload = nextChapters.map((ch) => ({
      id: ch.id,
      number: ch.number,
      title: ch.title,
      duration: ch.duration,
      price: Number(ch.price) || 0,
      lessons: (ch.lessons || []).map((l) => ({
        id: l.id,
        number: l.number,
        title: l.title,
        duration: l.duration,
        free: Boolean(l.free),
        videoName: l.videoName || "",
        fileSize: l.fileSize || "",
        videoUrl: l.videoUrl || "",
      })),
    }));
    const { course: updated } = saveInstructorCourse(
      { ...course, curriculum: curriculumPayload },
      user
    );
    setCourse(updated);
    if (successMessage) toast.success(successMessage);
  };

  // Full course edit submit via CreateCourseModal
  const handleEditCourseSubmit = async (modalData) => {
    if (!course) return;
    const nextStatus = approved ? course.status : "pending";
    const { course: updated } = await createCourseFromModal(modalData, {
      status: nextStatus,
      user,
    });
    setCourse(updated);
    toast.success(
      approved
        ? `Updated "${updated.title}"!`
        : `Updated & submitted "${updated.title}" for Admin approval!`
    );
  };

  const handleEditCourseDraft = async (modalData) => {
    if (!course) return;
    const { course: updated } = await createCourseFromModal(modalData, {
      status: approved ? course.status : "draft",
      user,
    });
    setCourse(updated);
    toast.info(`Saved updates to "${updated.title}".`);
  };

  const handleSubmitForApproval = () => {
    if (!course) return;
    const updatedList = submitInstructorCourseForApproval(course.id, user);
    const updated = updatedList.find((c) => c.id === course.id);
    if (updated) setCourse(updated);
    toast.success(`Submitted "${course.title}" for Admin approval!`);
  };

  // Chapter Handlers
  const handleOpenAddChapter = () => {
    setChapterDialog({
      mode: "add",
      index: chapters.length,
      title: "",
      price: "",
    });
  };

  const handleOpenEditChapter = (chapter, chapterIdx) => {
    setChapterDialog({
      mode: "edit",
      index: chapterIdx,
      title: chapter.title,
      price: chapter.price !== undefined && chapter.price !== null ? String(chapter.price) : "",
    });
  };

  const handleSaveChapter = (e) => {
    e.preventDefault();
    if (!chapterDialog.title.trim()) {
      toast.error("Chapter title is required.");
      return;
    }
    const rawPrice = String(chapterDialog.price ?? "").trim();
    const parsedPrice = Number(rawPrice);
    if (rawPrice === "" || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Chapter price is required.");
      return;
    }
    const price = Math.max(0, parsedPrice);
    const nextChapters = [...chapters];

    if (chapterDialog.mode === "add") {
      nextChapters.push({
        id: `ch-${Date.now().toString(36)}`,
        number: String(nextChapters.length + 1).padStart(2, "0"),
        title: chapterDialog.title.trim(),
        duration: "",
        price,
        lessons: [],
      });
      persistCurriculum(nextChapters, "Chapter added with pricing!");
    } else {
      const idx = chapterDialog.index;
      nextChapters[idx] = {
        ...nextChapters[idx],
        title: chapterDialog.title.trim(),
        price,
      };
      persistCurriculum(nextChapters, "Chapter details & price updated!");
    }
    setChapterDialog(null);
  };

  const handleDeleteChapter = (chapter, chapterIdx) => {
    const nextChapters = chapters
      .filter((_, idx) => idx !== chapterIdx)
      .map((ch, idx) => ({
        ...ch,
        number: String(idx + 1).padStart(2, "0"),
      }));
    persistCurriculum(nextChapters, `Removed chapter "${chapter.title}"`);
  };

  // Lesson Handlers
  const handleOpenAddLesson = (chapter, chapterIdx) => {
    if (!approved) {
      toast.info("Adding lessons/videos unlocks after Admin approval.");
      return;
    }
    setLessonDialog({
      mode: "add",
      chapterIdx,
      lessonIdx: (chapter.lessons || []).length,
      id: "",
      title: "",
      duration: "",
      videoName: "",
      videoUrl: "",
      fileSize: "",
      objectUrl: "",
      free: (chapter.lessons || []).length === 0,
    });
  };

  const handleOpenEditLesson = (chapter, chapterIdx, lesson, lessonIdx) => {
    setLessonDialog({
      mode: "edit",
      chapterIdx,
      lessonIdx,
      id: lesson.id,
      title: lesson.title || "",
      duration: lesson.duration || "",
      videoName: lesson.videoName || "",
      videoUrl: lesson.videoUrl || "",
      fileSize: lesson.fileSize || "",
      objectUrl: "",
      free: Boolean(lesson.free),
    });
  };

  const handleLessonVideoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReadingVideo(true);
    const meta = await extractVideoMetadata(file);
    const derivedTitle = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[-_]+/g, " ");
    setLessonDialog((prev) => ({
      ...prev,
      title: prev.title || derivedTitle,
      duration: meta.duration,
      videoName: file.name,
      fileSize: meta.fileSize,
      objectUrl: meta.objectUrl,
    }));
    setReadingVideo(false);
    toast.success(`Loaded "${file.name}" (${meta.duration})`);
  };

  const handleSaveLesson = (e) => {
    e.preventDefault();
    if (!lessonDialog.title.trim()) {
      toast.error("Lesson title is required.");
      return;
    }
    if (
      lessonDialog.mode === "add" &&
      !lessonDialog.videoName &&
      !lessonDialog.objectUrl
    ) {
      toast.error("Please upload a lesson video file.");
      return;
    }
    if (!lessonDialog.videoUrl.trim()) {
      toast.error("Referral link is required.");
      return;
    }
    if (!lessonDialog.duration.trim()) {
      toast.error("Lesson duration is required.");
      return;
    }
    const lessonId =
      lessonDialog.id ||
      `vid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    if (lessonDialog.objectUrl) {
      registerSessionVideoUrl(lessonId, lessonDialog.objectUrl);
    }

    const nextChapters = [...chapters];
    const targetChapter = nextChapters[lessonDialog.chapterIdx];
    const currentLessons = [...(targetChapter.lessons || [])];

    const updatedLesson = {
      id: lessonId,
      number: String(
        (lessonDialog.mode === "add"
          ? currentLessons.length
          : lessonDialog.lessonIdx) + 1
      ).padStart(2, "0"),
      title: lessonDialog.title.trim(),
      duration: lessonDialog.duration.trim(),
      videoName: lessonDialog.videoName || "",
      fileSize: lessonDialog.fileSize || "",
      videoUrl: lessonDialog.videoUrl.trim(),
      free: Boolean(lessonDialog.free),
    };

    if (lessonDialog.mode === "add") {
      currentLessons.push(updatedLesson);
    } else {
      currentLessons[lessonDialog.lessonIdx] = updatedLesson;
    }

    nextChapters[lessonDialog.chapterIdx] = {
      ...targetChapter,
      lessons: currentLessons,
    };

    persistCurriculum(
      nextChapters,
      lessonDialog.mode === "add"
        ? `Added lesson "${updatedLesson.title}"!`
        : `Updated lesson "${updatedLesson.title}"!`
    );
    setLessonDialog(null);
  };

  const handleDeleteLesson = (chapter, chapterIdx, lesson) => {
    const nextChapters = [...chapters];
    const filteredLessons = (nextChapters[chapterIdx].lessons || [])
      .filter((l) => l.id !== lesson.id)
      .map((l, idx) => ({
        ...l,
        number: String(idx + 1).padStart(2, "0"),
      }));
    nextChapters[chapterIdx] = {
      ...nextChapters[chapterIdx],
      lessons: filteredLessons,
    };
    persistCurriculum(nextChapters, `Removed lesson "${lesson.title}"`);
  };

  const handleOpenPreview = (lesson = null) => {
    setActiveLesson(lesson || previewLessons[0]);
    setVideoModalOpen(true);
  };

  return (
    <InstructorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="flex min-w-0 flex-col space-y-4 p-3.5 sm:space-y-6 sm:p-6 lg:h-full lg:p-7">
        {/* Header Row matching AdminCourseDetails */}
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
              {(statusKey === "draft" || statusKey === "rejected") && (
                <button
                  type="button"
                  onClick={handleSubmitForApproval}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit for Approval
                </button>
              )}

              {approved ? (
                <button
                  type="button"
                  onClick={() => handleOpenAddLesson(chapters[0], 0)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#f0440a]" />
                  Add Lesson Video
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                  <Lock className="h-3.5 w-3.5" />
                  Awaiting Admin Approval
                </span>
              )}

              <button
                type="button"
                onClick={() => setEditCourseModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#f0440a] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#cf3607]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Course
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
              This course may have been removed or moved to another workspace.
            </p>
            <Link
              to="/instructor/courses"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-[#f0440a] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
            >
              Back to Courses
            </Link>
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
            {/* Left: Identical Admin CourseDetailsSidebarCard */}
            <div className="min-w-0 lg:col-span-7 lg:h-full lg:overflow-y-auto lg:pr-1">
              <CourseDetailsSidebarCard
                course={course}
                enableAdminInstructorLink={false}
                onPreviewClick={() => handleOpenPreview(previewLessons[0])}
              />
            </div>

            {/* Right: Course Curriculum with Chapter Prices + Chapter & Lesson Editing */}
            <div className="min-w-0 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-1">
              <CourseCurriculumSection
                course={course}
                chapters={chapters}
                editable
                canEditVideos={approved}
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
                    videoUrl:
                      getLessonVideoUrl(lesson) || DEFAULT_PREVIEW_VIDEO,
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

      {/* Chapter Add / Edit (Title, Chapter Price) Modal */}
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
                Configure chapter name and chapter price. All fields are required.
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
                placeholder="e.g. Quadratic Equations & Roots"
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

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setChapterDialog(null)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#cf3607]"
              >
                {chapterDialog.mode === "add" ? "Add Chapter" : "Save Chapter"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lesson Add / Edit Modal */}
      {lessonDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit lesson details and video"
        >
          <form
            onSubmit={handleSaveLesson}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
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
                placeholder="e.g. Introduction & Core Concepts"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Lesson Video *
              </label>
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                <Film className="mx-auto h-5 w-5 text-[#f0440a]" />
                <p className="mt-1 text-xs font-bold text-slate-800">
                  {readingVideo
                    ? "Reading video duration..."
                    : lessonDialog.videoName ||
                      (lessonDialog.mode === "edit"
                        ? "Current lesson video linked (upload to replace)"
                        : "Upload lesson video *")}
                </p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#f0440a]">
                  <Upload className="h-3.5 w-3.5" />
                  Browse Video
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleLessonVideoSelect}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Referral Link *
                </label>
                <input
                  type="url"
                  required
                  value={lessonDialog.videoUrl}
                  onChange={(e) =>
                    setLessonDialog((prev) => ({
                      ...prev,
                      videoUrl: e.target.value,
                    }))
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#f0440a]"
                />
              </div>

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
                  placeholder="e.g. 12:00"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#f0440a]"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={lessonDialog.free}
                onChange={(e) =>
                  setLessonDialog((prev) => ({
                    ...prev,
                    free: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded accent-[#f0440a]"
              />
              Mark as free preview lesson
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLessonDialog(null)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#cf3607]"
              >
                {lessonDialog.mode === "add" ? "Add Lesson" : "Save Lesson"}
              </button>
            </div>
          </form>
        </div>
      )}
    </InstructorLayout>
  );
};

export default InstructorCourseDetails;
