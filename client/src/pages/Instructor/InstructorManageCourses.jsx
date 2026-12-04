import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Clock,
  Edit3,
  Eye,
  Film,
  Lock,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import CreateCourseModal from "../../components/Instructor/CreateCourseModal";
import { useAuth } from "../../context/AuthContext";
import {
  addLessonVideoToCourse,
  createCourseFromModal,
  deleteInstructorCourse,
  extractVideoMetadata,
  getApprovalStatus,
  getInstructorCourseLessons,
  getInstructorCourses,
  getLessonVideoUrl,
  isCourseApproved,
  removeLessonVideoFromCourse,
  submitInstructorCourseForApproval,
} from "../../services/instructorCourseService";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "approved", label: "Approved" },
  { id: "pending", label: "Pending" },
  { id: "rejected", label: "Rejected" },
  { id: "draft", label: "Draft" },
];

const STATUS_STYLES = {
  approved: {
    label: "Approved",
    badgeClass: "bg-emerald-500/15 text-emerald-700",
  },
  pending: {
    label: "Pending Approval",
    badgeClass: "bg-amber-500/15 text-amber-700",
  },
  rejected: {
    label: "Rejected",
    badgeClass: "bg-red-500/15 text-red-700",
  },
  draft: {
    label: "Draft",
    badgeClass: "bg-slate-200/80 text-slate-700",
  },
};

export const InstructorManageCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState(() => getInstructorCourses(user));
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal state for Create/Edit Course Popup
  const [manualCreateOpen, setManualCreateOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  // Modal state for Post-Approval Lesson Video Uploader
  const [manualVideoCourseId, setManualVideoCourseId] = useState("");
  const [readingVideo, setReadingVideo] = useState(false);
  const [lessonDraft, setLessonDraft] = useState({
    moduleTitle: "Module 1: Core Foundations",
    title: "",
    duration: "",
    videoName: "",
    fileSize: "",
    videoUrl: "",
    objectUrl: "",
  });

  const queryTab = searchParams.get("tab");
  const editIdParam = searchParams.get("edit");
  const targetCourseParam = searchParams.get("course");

  const approvedCourses = useMemo(
    () => courses.filter((c) => isCourseApproved(c)),
    [courses]
  );

  const activeEditCourse = useMemo(
    () =>
      editingCourse ||
      (editIdParam ? courses.find((c) => c.id === editIdParam) || null : null),
    [editingCourse, editIdParam, courses]
  );

  const isCreateModalOpen =
    manualCreateOpen || queryTab === "create" || Boolean(activeEditCourse);

  const isVideoModalFromQuery = queryTab === "upload" && !activeEditCourse;
  const activeVideoCourseId = useMemo(() => {
    if (manualVideoCourseId) return manualVideoCourseId;
    if (isVideoModalFromQuery) {
      if (
        targetCourseParam &&
        approvedCourses.some((c) => c.id === targetCourseParam)
      ) {
        return targetCourseParam;
      }
      return approvedCourses[0]?.id || "__none__";
    }
    return "";
  }, [
    manualVideoCourseId,
    isVideoModalFromQuery,
    targetCourseParam,
    approvedCourses,
  ]);

  const activeVideoCourse = useMemo(
    () =>
      courses.find((c) => c.id === activeVideoCourseId && isCourseApproved(c)) ||
      null,
    [courses, activeVideoCourseId]
  );

  const resetLessonDraft = (targetCourse = null) => {
    setLessonDraft({
      moduleTitle:
        targetCourse?.curriculum?.[0]?.title || "Module 1: Core Foundations",
      title: "",
      duration: "",
      videoName: "",
      fileSize: "",
      videoUrl: "",
      objectUrl: "",
    });
  };

  const openCreateModal = (courseToEdit = null) => {
    setEditingCourse(courseToEdit);
    setManualCreateOpen(true);
  };

  const closeCreateModal = () => {
    setManualCreateOpen(false);
    setEditingCourse(null);
    if (queryTab === "create" || editIdParam) {
      setSearchParams({});
    }
  };

  const openVideoModalForCourse = (course) => {
    if (!isCourseApproved(course)) {
      toast.info(
        "Lesson video uploads unlock after Admin approves this course."
      );
      return;
    }
    resetLessonDraft(course);
    setManualVideoCourseId(course.id);
  };

  const closeVideoModal = () => {
    setManualVideoCourseId("");
    resetLessonDraft();
    if (queryTab === "upload") {
      setSearchParams({});
    }
  };

  const handleCreateCourseSubmit = async (modalData) => {
    const { course, courses: next } = await createCourseFromModal(modalData, {
      status: "pending",
      user,
    });
    setCourses(next);
    toast.success(
      `"${course.title}" submitted for Admin approval! Lesson uploads unlock once approved.`
    );
  };

  const handleSaveCourseDraft = async (modalData) => {
    const { course, courses: next } = await createCourseFromModal(modalData, {
      status: "draft",
      user,
    });
    setCourses(next);
    toast.info(`Saved "${course.title}" as draft.`);
  };

  const handleSubmitDraftOrRejected = (course) => {
    const next = submitInstructorCourseForApproval(course.id, user);
    setCourses(next);
    toast.success(`Submitted "${course.title}" to Admin for approval!`);
  };

  const handleVideoFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReadingVideo(true);
    const meta = await extractVideoMetadata(file);
    const derivedTitle = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[-_]+/g, " ");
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

  const handleAttachVideo = (e) => {
    e.preventDefault();
    if (!activeVideoCourse) {
      toast.error("Please select an Admin-approved course first.");
      return;
    }
    if (!lessonDraft.moduleTitle.trim()) {
      toast.error("Module title is required.");
      return;
    }
    if (!lessonDraft.title.trim()) {
      toast.error("Please enter a lesson video title.");
      return;
    }
    if (!lessonDraft.videoName && !lessonDraft.objectUrl) {
      toast.error("Please choose a video file.");
      return;
    }
    if (!lessonDraft.videoUrl.trim()) {
      toast.error("Please enter a referral link.");
      return;
    }
    if (!lessonDraft.duration.trim()) {
      toast.error("Please enter the lesson duration.");
      return;
    }

    const result = addLessonVideoToCourse(
      activeVideoCourse.id,
      lessonDraft.moduleTitle,
      lessonDraft,
      user
    );

    if (result?.blocked) {
      toast.error("Admin approval is required before uploading lesson videos.");
      return;
    }

    if (result) {
      setCourses(result.courses);
      toast.success(
        `Uploaded "${lessonDraft.title}" to "${result.course.title}"!`
      );
      resetLessonDraft(result.course);
    }
  };

  const handleDeleteLesson = (courseId, lessonId) => {
    const result = removeLessonVideoFromCourse(courseId, lessonId, user);
    if (result) {
      setCourses(result.courses);
      toast.info("Lesson removed from course.");
    }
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
        (c.gradeLabel || "").toLowerCase().includes(q) ||
        (c.category || "").toLowerCase().includes(q)
    );
  }, [courses, searchQuery]);

  const statusCounts = useMemo(
    () => ({
      all: searchFilteredPool.length,
      approved: searchFilteredPool.filter((c) => isCourseApproved(c)).length,
      pending: searchFilteredPool.filter(
        (c) => getApprovalStatus(c) === "pending"
      ).length,
      rejected: searchFilteredPool.filter(
        (c) => getApprovalStatus(c) === "rejected"
      ).length,
      draft: searchFilteredPool.filter(
        (c) => getApprovalStatus(c) === "draft"
      ).length,
    }),
    [searchFilteredPool]
  );

  const visibleCourses = useMemo(() => {
    if (statusFilter === "all") return searchFilteredPool;
    return searchFilteredPool.filter(
      (c) => getApprovalStatus(c) === statusFilter
    );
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
                  Create courses for Admin review, then upload lesson videos once approved.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {approvedCourses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openVideoModalForCourse(approvedCourses[0])}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-[#f0440a]/40 hover:bg-indigo-50/50 hover:text-[#f0440a]"
                  >
                    <Video className="h-3.5 w-3.5 text-[#f0440a]" />
                    Upload Videos
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openCreateModal(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Course
                </button>
              </div>
            </div>

            {/* Search & Approval Status Filter Tabs */}
            <div className="flex w-full flex-col justify-between gap-2.5 md:flex-row md:items-center">
              <div className="relative min-w-0 flex-1 md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Search courses, standard, or category..."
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
          </div>

          {/* Scrollable Course Table & Mobile Cards */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {visibleCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  No courses found
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Create a course and submit it to Admin. Once approved, you can upload lessons and videos.
                </p>
                <button
                  type="button"
                  onClick={() => openCreateModal(null)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create New Course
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
                        <th className="px-4 py-3">Level / Std</th>
                        <th className="px-4 py-3">Videos</th>
                        <th className="px-4 py-3">Fee</th>
                        <th className="px-4 py-3">Admin Approval</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleCourses.map((course) => {
                        const lessons = getInstructorCourseLessons(course);
                        const statusKey = getApprovalStatus(course);
                        const statusMeta =
                          STATUS_STYLES[statusKey] || STATUS_STYLES.pending;
                        const approved = isCourseApproved(course);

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
                              {course.level || course.gradeLabel}
                            </td>
                            <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                              {lessons.length} videos
                            </td>
                            <td className="px-4 py-3 text-xs font-bold text-slate-900">
                              ₹{course.fee.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
                              >
                                {statusKey === "pending" && (
                                  <Clock className="h-3 w-3" />
                                )}
                                {statusMeta.label}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                {approved ? (
                                  <button
                                    type="button"
                                    onClick={() => openVideoModalForCourse(course)}
                                    title="Upload lesson video to approved course"
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-[#f0440a] transition hover:bg-indigo-100"
                                  >
                                    <Video className="h-3.5 w-3.5" />
                                    Add Video
                                  </button>
                                ) : statusKey === "draft" ||
                                  statusKey === "rejected" ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSubmitDraftOrRejected(course)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f0440a] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#cf3607]"
                                  >
                                    <Send className="h-3 w-3" />
                                    {statusKey === "rejected"
                                      ? "Resubmit"
                                      : "Submit for Approval"}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openVideoModalForCourse(course)
                                    }
                                    title="Lesson uploads unlock after Admin approval"
                                    className="inline-flex cursor-not-allowed items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-400"
                                  >
                                    <Lock className="h-3 w-3" />
                                    Videos Locked
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => openCreateModal(course)}
                                  title="Edit course details"
                                  aria-label={`Edit ${course.title}`}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <Link
                                  to={`/instructor/courses/${course.id}`}
                                  title="Preview course details"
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
                    const statusKey = getApprovalStatus(course);
                    const statusMeta =
                      STATUS_STYLES[statusKey] || STATUS_STYLES.pending;
                    const approved = isCourseApproved(course);

                    return (
                      <div
                        key={course.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[var(--course-card-bg,#f4f4f4)] p-4"
                      >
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
                              {course.level || course.gradeLabel} •{" "}
                              {lessons.length} videos • ₹
                              {course.fee.toLocaleString("en-IN")}
                            </p>
                            <span
                              className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3">
                          {approved ? (
                            <button
                              type="button"
                              onClick={() => openVideoModalForCourse(course)}
                              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-[#f0440a] px-3 py-1.5 text-xs font-bold text-white"
                            >
                              <Video className="h-3.5 w-3.5" />
                              Add Video
                            </button>
                          ) : statusKey === "draft" ||
                            statusKey === "rejected" ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleSubmitDraftOrRejected(course)
                              }
                              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-[#f0440a] px-3 py-1.5 text-xs font-bold text-white"
                            >
                              <Send className="h-3 w-3" />
                              Submit
                            </button>
                          ) : (
                            <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-slate-200/70 px-3 py-1.5 text-xs font-semibold text-slate-500">
                              <Lock className="h-3 w-3" />
                              Pending Approval
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCreateModal(course)}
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
            )}
          </div>
        </div>
      </div>

      {/* Two-step Course Creation / Edit Popup Modal */}
      <CreateCourseModal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        onSubmit={handleCreateCourseSubmit}
        onSaveDraft={handleSaveCourseDraft}
        initialCourse={activeEditCourse}
      />

      {/* Post-Approval Lesson Video Upload Modal */}
      {Boolean(activeVideoCourseId) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Upload video lesson to approved course"
        >
          <div className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="headfont text-lg font-bold text-slate-900">
                  Upload Lesson Video
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Attach recorded lessons & videos to Admin-approved courses.
                </p>
              </div>
              <button
                type="button"
                onClick={closeVideoModal}
                className="cursor-pointer rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            {approvedCourses.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                <p className="font-bold">No Admin-Approved Courses Yet</p>
                <p className="mt-1 leading-relaxed">
                  Create a course and wait for Admin approval first. Once the Admin approves your course, lesson video uploading unlocks automatically.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAttachVideo} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Approved Course *
                  </label>
                  <select
                    required
                    value={activeVideoCourse?.id || ""}
                    onChange={(e) => {
                      const nextCourse = approvedCourses.find(
                        (c) => c.id === e.target.value
                      );
                      setManualVideoCourseId(e.target.value);
                      resetLessonDraft(nextCourse);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#f0440a] focus:bg-white"
                  >
                    {approvedCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Module Title *
                  </label>
                  <input
                    type="text"
                    required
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
                      setLessonDraft((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="e.g. Introduction & Concept Walkthrough"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#f0440a] focus:bg-white"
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
                        : lessonDraft.videoName ||
                          "Choose MP4 / WebM / MOV video *"}
                    </p>
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#f0440a]">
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
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Referral Link *
                    </label>
                    <input
                      type="url"
                      required
                      value={lessonDraft.videoUrl}
                      onChange={(e) =>
                        setLessonDraft((prev) => ({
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
                      value={lessonDraft.duration}
                      onChange={(e) =>
                        setLessonDraft((prev) => ({
                          ...prev,
                          duration: e.target.value,
                        }))
                      }
                      placeholder="e.g. 15m"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#f0440a]"
                    />
                  </div>
                </div>

                {activeVideoCourse &&
                  getInstructorCourseLessons(activeVideoCourse).length > 0 && (
                    <div className="max-h-36 space-y-1.5 overflow-y-auto border-t border-slate-200 pt-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Uploaded Lessons (
                        {getInstructorCourseLessons(activeVideoCourse).length})
                      </p>
                      {getInstructorCourseLessons(activeVideoCourse).map(
                        (lesson) => (
                          <div
                            key={lesson.id}
                            className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">
                                {lesson.title}
                              </p>
                              <p className="truncate text-[10px] text-slate-500">
                                {lesson.moduleTitle} • {lesson.duration}
                                {getLessonVideoUrl(lesson)
                                  ? " • Ready to play"
                                  : ""}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteLesson(
                                  activeVideoCourse.id,
                                  lesson.id
                                )
                              }
                              aria-label={`Remove ${lesson.title}`}
                              className="cursor-pointer rounded p-1 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeVideoModal}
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
            )}
          </div>
        </div>
      )}
    </InstructorLayout>
  );
};

export default InstructorManageCourses;
