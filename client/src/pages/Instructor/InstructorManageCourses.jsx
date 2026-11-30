import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Edit3,
  Eye,
  Film,
  ImagePlus,
  Plus,
  Search,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import { useAuth } from "../../context/AuthContext";
import {
  CATEGORY_OPTIONS,
  COVER_PRESETS,
  GRADE_OPTIONS,
  addLessonVideoToCourse,
  deleteInstructorCourse,
  extractVideoMetadata,
  getInstructorCourseById,
  getInstructorCourseLessons,
  getInstructorCourses,
  getLessonVideoUrl,
  readImageFilePreview,
  registerSessionVideoUrl,
  saveInstructorCourse,
  toggleInstructorCourseStatus,
} from "../../services/instructorCourseService";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Draft" },
];

const createEmptyForm = () => ({
  id: "",
  title: "",
  description: "",
  overview: "",
  gradeLabel: "Std 9 - 10",
  category: "Mathematics",
  duration: "10h 30m",
  fee: "699",
  originalFee: "1399",
  image: COVER_PRESETS[0].src,
  status: "published",
  highlightsText:
    "Step-by-step recorded video lessons\nDownloadable practice worksheets\nWeekly doubt-solving summary",
  curriculum: [
    {
      title: "Module 1: Core Foundations",
      duration: "3h 00m",
      lessons: [],
    },
  ],
});

const courseToForm = (course) => ({
  id: course.id,
  title: course.title || "",
  description: course.description || "",
  overview: course.overview || "",
  gradeLabel: course.gradeLabel || "Std 9 - 10",
  category: course.category || "Mathematics",
  duration: course.duration || "10h 00m",
  fee: String(course.fee ?? 699),
  originalFee: String(course.originalFee ?? 1399),
  image: course.image || COVER_PRESETS[0].src,
  status: course.status || "published",
  highlightsText: Array.isArray(course.highlights)
    ? course.highlights.join("\n")
    : "",
  curriculum:
    Array.isArray(course.curriculum) && course.curriculum.length > 0
      ? course.curriculum
      : [{ title: "Module 1: Core Foundations", duration: "3h 00m", lessons: [] }],
});

export const InstructorManageCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState(() => getInstructorCourses(user));
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const editIdParam = searchParams.get("edit");
  const tabParam = searchParams.get("tab");

  const initialCourse = editIdParam
    ? getInstructorCourseById(editIdParam, user)
    : null;

  const activeMode =
    initialCourse || tabParam === "upload" ? "upload" : "manage";
  const [formState, setFormState] = useState(() =>
    initialCourse ? courseToForm(initialCourse) : createEmptyForm()
  );

  // Video lesson draft state inside the Upload Studio
  const [lessonDraft, setLessonDraft] = useState({
    moduleTitle: "Module 1: Core Foundations",
    title: "",
    duration: "",
    videoName: "",
    fileSize: "",
    videoUrl: "",
    objectUrl: "",
  });
  const [readingVideo, setReadingVideo] = useState(false);

  // Quick upload video modal/target for existing course row
  const [quickVideoCourseId, setQuickVideoCourseId] = useState("");

  const switchMode = (nextMode, targetCourse = null) => {
    if (nextMode === "upload") {
      if (targetCourse) {
        setFormState(courseToForm(targetCourse));
        setSearchParams({ tab: "upload", edit: targetCourse.id });
        setLessonDraft((prev) => ({
          ...prev,
          moduleTitle:
            targetCourse.curriculum?.[0]?.title || "Module 1: Core Foundations",
        }));
      } else {
        setFormState(createEmptyForm());
        setSearchParams({ tab: "upload" });
      }
    } else {
      setSearchParams({});
    }
  };

  const handleCoverImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = await readImageFilePreview(file);
    if (preview) {
      setFormState((prev) => ({ ...prev, image: preview }));
      toast.success("Course cover image attached!");
    }
  };

  const handleVideoFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReadingVideo(true);
    const meta = await extractVideoMetadata(file);
    const derivedTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
    setLessonDraft((prev) => ({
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

  const handleAddLessonToDraftCourse = () => {
    if (!lessonDraft.title.trim()) {
      toast.error("Please enter a lesson video title.");
      return;
    }
    if (!lessonDraft.videoName && !lessonDraft.videoUrl.trim()) {
      toast.error("Please upload a video file or enter a video URL.");
      return;
    }

    const lessonId = `vid-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    if (lessonDraft.objectUrl) {
      registerSessionVideoUrl(lessonId, lessonDraft.objectUrl);
    }

    const newLesson = {
      id: lessonId,
      title: lessonDraft.title.trim(),
      duration: lessonDraft.duration.trim() || "12m 00s",
      videoName: lessonDraft.videoName || "External Video URL",
      fileSize: lessonDraft.fileSize || "",
      videoUrl: lessonDraft.videoUrl.trim(),
    };

    const targetModule =
      lessonDraft.moduleTitle.trim() || "Module 1: Core Foundations";

    setFormState((prev) => {
      const modules = [...(prev.curriculum || [])];
      const idx = modules.findIndex(
        (m) => m.title.toLowerCase() === targetModule.toLowerCase()
      );
      if (idx >= 0) {
        modules[idx] = {
          ...modules[idx],
          lessons: [...(modules[idx].lessons || []), newLesson],
        };
      } else {
        modules.push({
          title: targetModule,
          duration: newLesson.duration,
          lessons: [newLesson],
        });
      }
      return { ...prev, curriculum: modules };
    });

    setLessonDraft((prev) => ({
      ...prev,
      title: "",
      duration: "",
      videoName: "",
      fileSize: "",
      videoUrl: "",
      objectUrl: "",
    }));
    toast.success(`Added video "${newLesson.title}" to course curriculum!`);
  };

  const handleRemoveLesson = (moduleIdx, lessonId) => {
    setFormState((prev) => ({
      ...prev,
      curriculum: prev.curriculum
        .map((mod, idx) =>
          idx === moduleIdx
            ? {
                ...mod,
                lessons: (mod.lessons || []).filter((l) => l.id !== lessonId),
              }
            : mod
        )
        .filter((mod, idx) => idx === 0 || (mod.lessons || []).length > 0),
    }));
  };

  const handleSaveCourse = (e) => {
    e.preventDefault();
    if (!formState.title.trim()) {
      toast.error("Course title is required.");
      return;
    }
    if (!formState.description.trim()) {
      toast.error("Course short description is required.");
      return;
    }

    const totalVideos = formState.curriculum.reduce(
      (sum, mod) => sum + (mod.lessons?.length || 0),
      0
    );
    if (totalVideos === 0) {
      toast.error("Please add at least one lesson video to the course.");
      return;
    }

    const fee = Math.max(0, Number(formState.fee) || 0);
    const originalFee = Math.max(fee, Number(formState.originalFee) || fee);
    const highlights = formState.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const { course, courses: updated } = saveInstructorCourse(
      {
        id: formState.id || undefined,
        title: formState.title.trim(),
        description: formState.description.trim(),
        overview: formState.overview.trim() || formState.description.trim(),
        gradeLabel: formState.gradeLabel,
        category: formState.category,
        duration: formState.duration.trim() || "10h 00m",
        fee,
        originalFee,
        image: formState.image,
        status: formState.status,
        highlights,
        curriculum: formState.curriculum,
      },
      user
    );

    setCourses(updated);
    toast.success(
      formState.id
        ? `Updated "${course.title}"!`
        : `Published "${course.title}" to your Course Page!`
    );
    switchMode("manage");
  };

  const handleQuickAttachVideo = (e) => {
    e.preventDefault();
    if (!quickVideoCourseId) return;
    if (!lessonDraft.title.trim()) {
      toast.error("Please enter a lesson video title.");
      return;
    }
    if (!lessonDraft.videoName && !lessonDraft.videoUrl.trim()) {
      toast.error("Please choose a video file or provide a video URL.");
      return;
    }

    const result = addLessonVideoToCourse(
      quickVideoCourseId,
      lessonDraft.moduleTitle,
      lessonDraft,
      user
    );

    if (result) {
      setCourses(result.courses);
      toast.success(
        `Uploaded "${lessonDraft.title}" to "${result.course.title}"!`
      );
      setQuickVideoCourseId("");
      setLessonDraft({
        moduleTitle: "Module 1: Core Foundations",
        title: "",
        duration: "",
        videoName: "",
        fileSize: "",
        videoUrl: "",
        objectUrl: "",
      });
    }
  };

  const handleToggleStatus = (courseId) => {
    const next = toggleInstructorCourseStatus(courseId, user);
    setCourses(next);
    const updated = next.find((c) => c.id === courseId);
    toast.success(
      updated?.status === "draft"
        ? `"${updated.title}" moved to Draft`
        : `"${updated.title}" is now Published`
    );
  };

  const handleDeleteCourse = (course) => {
    const next = deleteInstructorCourse(course.id, user);
    setCourses(next);
    toast.info(`Removed "${course.title}"`);
  };

  const searchFilteredPool = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.gradeLabel.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q)
    );
  }, [courses, searchQuery]);

  const statusCounts = useMemo(
    () => ({
      all: searchFilteredPool.length,
      published: searchFilteredPool.filter((c) => c.status !== "draft").length,
      draft: searchFilteredPool.filter((c) => c.status === "draft").length,
    }),
    [searchFilteredPool]
  );

  const visibleCourses = useMemo(() => {
    if (statusFilter === "published") {
      return searchFilteredPool.filter((c) => c.status !== "draft");
    }
    if (statusFilter === "draft") {
      return searchFilteredPool.filter((c) => c.status === "draft");
    }
    return searchFilteredPool;
  }, [searchFilteredPool, statusFilter]);

  return (
    <InstructorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-1 flex-col overflow-hidden bg-white">
          {/* Fixed Toolbar */}
          <div className="shrink-0 flex flex-col gap-2.5 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Course & Video Studio
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Upload course videos, organize lessons, and manage courses shown on your Course Page.
                </p>
              </div>

              {/* Studio Mode Toggle */}
              <div className="flex items-center rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => switchMode("manage")}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    activeMode === "manage"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Manage Courses ({courses.length})
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("upload")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    activeMode === "upload"
                      ? "bg-[#f0440a] text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {formState.id ? "Edit Course" : "Upload Course & Video"}
                </button>
              </div>
            </div>

            {activeMode === "manage" && (
              <div className="flex w-full flex-col justify-between gap-2.5 md:flex-row md:items-center">
                <div className="relative min-w-0 flex-1 md:max-w-sm">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    placeholder="Search your uploaded courses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
                  />
                </div>

                <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                  {STATUS_TABS.map((tab) => {
                    const isActive = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all sm:px-3 ${
                          isActive
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                            isActive
                              ? "bg-indigo-50 text-[#f0440a]"
                              : "bg-slate-200/80 text-slate-600"
                          }`}
                        >
                          {statusCounts[tab.id] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Scrollable Studio Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {activeMode === "manage" ? (
              visibleCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                  <BookOpen className="h-10 w-10 text-slate-300" />
                  <h2 className="mt-3 text-base font-bold text-slate-900">
                    No courses found
                  </h2>
                  <p className="mt-1 max-w-sm text-xs text-slate-500">
                    Create a new course and upload lesson videos to publish them to your Course Page.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchMode("upload")}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload New Course
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Desktop Table */}
                  <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white lg:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Course</th>
                          <th className="px-4 py-3">Standard</th>
                          <th className="px-4 py-3">Videos</th>
                          <th className="px-4 py-3">Fee</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visibleCourses.map((course) => {
                          const lessons = getInstructorCourseLessons(course);
                          const isPublished = course.status !== "draft";
                          return (
                            <tr
                              key={course.id}
                              className="transition-colors hover:bg-slate-50/70"
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={course.image}
                                    alt={course.title}
                                    className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                                  />
                                  <div className="min-w-0">
                                    <p className="max-w-xs truncate font-bold text-slate-900">
                                      {course.title}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                      {course.category} • {course.duration}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                                {course.gradeLabel}
                              </td>
                              <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                                {lessons.length} videos
                              </td>
                              <td className="px-4 py-3 text-xs font-bold text-slate-900">
                                ₹{course.fee.toLocaleString("en-IN")}
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(course.id)}
                                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                                    isPublished
                                      ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25"
                                      : "bg-amber-500/15 text-amber-700 hover:bg-amber-500/25"
                                  }`}
                                >
                                  {isPublished ? "Published" : "Draft"}
                                </button>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setQuickVideoCourseId(course.id);
                                      setLessonDraft((prev) => ({
                                        ...prev,
                                        moduleTitle:
                                          course.curriculum?.[0]?.title ||
                                          "Module 1: Core Foundations",
                                      }));
                                    }}
                                    title="Upload video to this course"
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-[#f0440a] transition hover:bg-indigo-100"
                                  >
                                    <Video className="h-3.5 w-3.5" />
                                    Add Video
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => switchMode("upload", course)}
                                    title="Edit course"
                                    aria-label={`Edit ${course.title}`}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  <Link
                                    to={`/instructor/courses/${course.id}`}
                                    title="Preview course page"
                                    aria-label={`Preview ${course.title}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCourse(course)}
                                    title="Delete course"
                                    aria-label={`Delete ${course.title}`}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-red-500/10 text-red-600 transition hover:bg-red-500/20"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile / Tablet Cards */}
                  <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
                    {visibleCourses.map((course) => {
                      const lessons = getInstructorCourseLessons(course);
                      const isPublished = course.status !== "draft";
                      return (
                        <div
                          key={course.id}
                          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[var(--course-card-bg,#f4f4f4)] p-4"
                        >
                          <div>
                            <div className="flex items-start gap-3">
                              <img
                                src={course.image}
                                alt={course.title}
                                className="h-14 w-20 shrink-0 rounded-xl object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-slate-900">
                                  {course.title}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  {course.gradeLabel} • {lessons.length} videos • ₹
                                  {course.fee.toLocaleString("en-IN")}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(course.id)}
                                  className={`mt-2 cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    isPublished
                                      ? "bg-emerald-500/15 text-emerald-700"
                                      : "bg-amber-500/15 text-amber-700"
                                  }`}
                                >
                                  {isPublished ? "Published" : "Draft"}
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3">
                            <button
                              type="button"
                              onClick={() => setQuickVideoCourseId(course.id)}
                              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-[#f0440a] px-3 py-1.5 text-xs font-bold text-white"
                            >
                              <Video className="h-3.5 w-3.5" />
                              Add Video
                            </button>
                            <button
                              type="button"
                              onClick={() => switchMode("upload", course)}
                              className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/instructor/courses/${course.id}`)
                              }
                              className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )
            ) : (
              /* Upload Course & Lesson Videos Form */
              <form
                onSubmit={handleSaveCourse}
                className="grid gap-6 lg:grid-cols-12"
              >
                {/* Left Column: Course Metadata */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="headfont text-base font-bold text-slate-900">
                      {formState.id
                        ? "Edit Course Details"
                        : "1. Course Information"}
                    </h2>
                    {formState.id && (
                      <button
                        type="button"
                        onClick={() => switchMode("upload", null)}
                        className="cursor-pointer text-xs font-bold text-[#f0440a] hover:underline"
                      >
                        + Start Fresh Course
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Course Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.title}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      placeholder="e.g. Class 10 Trigonometry & Geometry Mastery"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Short Subheading / Summary *
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.description}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Concise one-line description shown on the course card..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Detailed Course Overview
                    </label>
                    <textarea
                      rows={3}
                      value={formState.overview}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          overview: e.target.value,
                        }))
                      }
                      placeholder="Explain what learners achieve in this course..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a] focus:bg-white"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Target Class / Standard
                      </label>
                      <select
                        value={formState.gradeLabel}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            gradeLabel: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a]"
                      >
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g.label} value={g.label}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Category
                      </label>
                      <select
                        value={formState.category}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            category: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a]"
                      >
                        {CATEGORY_OPTIONS.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Total Duration
                      </label>
                      <input
                        type="text"
                        value={formState.duration}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            duration: e.target.value,
                          }))
                        }
                        placeholder="e.g. 12h 30m"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Original Fee (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={formState.originalFee}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            originalFee: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Actual Fee (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={formState.fee}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            fee: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a]"
                      />
                    </div>
                  </div>

                  {/* Cover Thumbnail Picker / Upload */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Course Cover Thumbnail
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <img
                        src={formState.image}
                        alt="Course cover preview"
                        className="h-16 w-28 rounded-xl border border-slate-200 object-cover"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50">
                        <ImagePlus className="h-4 w-4 text-[#f0440a]" />
                        Upload Thumbnail
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {COVER_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              image: preset.src,
                            }))
                          }
                          className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                            formState.image === preset.src
                              ? "border-[#f0440a] bg-indigo-50 text-[#f0440a]"
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Learning Highlights (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={formState.highlightsText}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          highlightsText: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-[#f0440a] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Right Column: Upload Video Lessons + Publish */}
                <div className="space-y-4 lg:col-span-5">
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                    <h2 className="headfont text-base font-bold text-slate-900">
                      2. Upload Lesson Videos
                    </h2>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Module Name
                      </label>
                      <input
                        type="text"
                        value={lessonDraft.moduleTitle}
                        onChange={(e) =>
                          setLessonDraft((prev) => ({
                            ...prev,
                            moduleTitle: e.target.value,
                          }))
                        }
                        placeholder="e.g. Module 1: Core Foundations"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Lesson Video Title
                      </label>
                      <input
                        type="text"
                        value={lessonDraft.title}
                        onChange={(e) =>
                          setLessonDraft((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        placeholder="e.g. Introduction to Quadratic Roots"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a]"
                      />
                    </div>

                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center">
                      <Film className="mx-auto h-6 w-6 text-[#f0440a]" />
                      <p className="mt-1.5 text-xs font-bold text-slate-800">
                        {readingVideo
                          ? "Reading video duration..."
                          : lessonDraft.videoName || "Choose a video file to upload"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        MP4, WebM, MOV • Duration auto-detected
                      </p>
                      <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#f0440a]">
                        <Upload className="h-3.5 w-3.5" />
                        Select Video File
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleVideoFileSelect}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Or Video URL
                        </label>
                        <input
                          type="url"
                          value={lessonDraft.videoUrl}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({
                              ...prev,
                              videoUrl: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#f0440a]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Video Duration
                        </label>
                        <input
                          type="text"
                          value={lessonDraft.duration}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({
                              ...prev,
                              duration: e.target.value,
                            }))
                          }
                          placeholder="e.g. 14m 20s"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#f0440a]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddLessonToDraftCourse}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#f0440a] bg-white px-4 py-2 text-xs font-bold text-[#f0440a] transition hover:bg-indigo-50"
                    >
                      <Plus className="h-4 w-4" />
                      Add Video to Curriculum
                    </button>

                    {/* Attached Lessons Preview List */}
                    <div className="space-y-2 border-t border-slate-200 pt-3">
                      <p className="text-xs font-bold text-slate-700">
                        Attached Videos (
                        {formState.curriculum.reduce(
                          (sum, m) => sum + (m.lessons?.length || 0),
                          0
                        )}
                        )
                      </p>
                      <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                        {formState.curriculum.map((mod, mIdx) =>
                          (mod.lessons || []).map((lesson) => {
                            const hasPreview = Boolean(
                              getLessonVideoUrl(lesson)
                            );
                            return (
                              <div
                                key={lesson.id}
                                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-slate-900">
                                    {lesson.title}
                                  </p>
                                  <p className="truncate text-[11px] text-slate-500">
                                    {mod.title} • {lesson.duration}
                                    {hasPreview ? " • Ready to play" : ""}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveLesson(mIdx, lesson.id)
                                  }
                                  aria-label={`Remove ${lesson.title}`}
                                  className="cursor-pointer rounded-full p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Publish Controls */}
                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">
                        Visibility Status
                      </span>
                      <select
                        value={formState.status}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            status: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 outline-none focus:border-[#f0440a]"
                      >
                        <option value="published">Published (Live on Course Page)</option>
                        <option value="draft">Draft (Hidden)</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-full bg-[#f0440a] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
                    >
                      {formState.id
                        ? "Save Course & Video Changes"
                        : "Publish Course & Videos"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Quick Upload Video Modal for Existing Course */}
      {quickVideoCourseId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Upload video to course"
        >
          <form
            onSubmit={handleQuickAttachVideo}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div>
              <h2 className="headfont text-lg font-bold text-slate-900">
                Upload Video Lesson
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Add a recorded lesson directly into this course curriculum.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Module Title
              </label>
              <input
                type="text"
                value={lessonDraft.moduleTitle}
                onChange={(e) =>
                  setLessonDraft((prev) => ({
                    ...prev,
                    moduleTitle: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Lesson Title *
              </label>
              <input
                type="text"
                required
                value={lessonDraft.title}
                onChange={(e) =>
                  setLessonDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g. Practice Numericals Walkthrough"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
              <p className="text-xs font-bold text-slate-800">
                {lessonDraft.videoName || "Choose MP4 / WebM video file"}
              </p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-[#f0440a]">
                <Upload className="h-3.5 w-3.5" />
                Browse Video
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileSelect}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="url"
                value={lessonDraft.videoUrl}
                onChange={(e) =>
                  setLessonDraft((prev) => ({
                    ...prev,
                    videoUrl: e.target.value,
                  }))
                }
                placeholder="Or Video URL"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#f0440a]"
              />
              <input
                type="text"
                value={lessonDraft.duration}
                onChange={(e) =>
                  setLessonDraft((prev) => ({
                    ...prev,
                    duration: e.target.value,
                  }))
                }
                placeholder="Duration (e.g. 15m)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#f0440a]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setQuickVideoCourseId("")}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#cf3607]"
              >
                Upload Video
              </button>
            </div>
          </form>
        </div>
      )}
    </InstructorLayout>
  );
};

export default InstructorManageCourses;
