import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { AlertCircle, CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseCurriculumSection from "../../components/Admin/CourseCurriculumSection";
import RejectCourseModal from "../../components/Admin/RejectCourseModal";
import AdminQuizOverviewModal from "../../components/Admin/AdminQuizOverviewModal";
import { normalizeCourse } from "../../utils/courseNormalizer";
import { fetchInstructorCourseQuizzes } from "../../services/quizService";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function AdminCourseDetails({ courseId }) {
  const location = useLocation();
  const [course, setCourse] = useState(location.state?.course || null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [changesModalOpen, setChangesModalOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);
  const [courseQuizzes, setCourseQuizzes] = useState([]);
  const [quizOverview, setQuizOverview] = useState({
    open: false,
    quiz: null,
    chapterTitle: "",
  });

  useEffect(() => {
    let active = true;
    const fetchCourseDetails = async () => {
      if (!courseId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const token = localStorage.getItem("kiddo_key");
        const res = await fetch(`${API_URL}/courses/${courseId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (active && res.ok && data.success && data.data) {
          setCourse(normalizeCourse(data.data));
        }
      } catch (err) {
        console.error("Failed to fetch course details:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCourseDetails();
    return () => {
      active = false;
    };
  }, [courseId]);

  useEffect(() => {
    if (!courseId) return undefined;
    let active = true;
    fetchInstructorCourseQuizzes(courseId)
      .then((list) => {
        if (active) setCourseQuizzes(list);
      })
      .catch(() => {});
    return () => {
      active = false;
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

  const courseQuiz = useMemo(
    () => courseQuizzes.find((q) => q.scope === "course" || !q.lesson) || null,
    [courseQuizzes]
  );

  const handleOpenQuizOverview = (quiz, chapter = null) => {
    if (!quiz) return;
    setQuizOverview({
      open: true,
      quiz,
      chapterTitle: chapter?.title || quiz?.lesson?.heading || "",
    });
  };

  const submitStatusChange = async (nextStatus, reason = "") => {
    if (!course) return false;
    const action =
      nextStatus === "approved"
        ? "approve"
        : nextStatus === "changes_requested"
          ? "request-changes"
          : "reject";
    setActionLoading(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/courses/${course.id}/${action}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body:
          nextStatus === "rejected" || nextStatus === "changes_requested"
            ? JSON.stringify({ reason })
            : undefined,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Failed to ${action} course`);

      setCourse((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatus,
              rejectionReason:
                nextStatus === "rejected" || nextStatus === "changes_requested"
                  ? reason
                  : "",
              correctionNote: nextStatus === "changes_requested" ? reason : "",
            }
          : prev
      );
      if (nextStatus === "approved") toast.success("Course approved!");
      else if (nextStatus === "changes_requested")
        toast.info("Correction request sent to instructor.");
      else toast.warn("Course rejected!");
      return true;
    } catch (err) {
      toast.error(err.message || "Failed to update course status");
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (nextStatus === "rejected") {
      setRejectModalOpen(true);
      return;
    }
    if (nextStatus === "changes_requested") {
      setChangesModalOpen(true);
      return;
    }
    await submitStatusChange(nextStatus);
  };

  const handleConfirmReject = async (reason) => {
    const ok = await submitStatusChange("rejected", reason);
    if (ok) setRejectModalOpen(false);
  };

  const handleConfirmChanges = async (reason) => {
    const ok = await submitStatusChange("changes_requested", reason);
    if (ok) setChangesModalOpen(false);
  };

  const handleOpenPreview = (lesson) => {
    const targetLesson =
      lesson && lesson.id
        ? lesson
        : {
            id: "intro",
            title: `${course?.title || "Course"} — Intro Preview`,
            duration: course?.duration || "Intro",
            videoUrl:
              course?.videoUrl ||
              "https://www.w3schools.com/html/mov_bbb.mp4",
          };
    setActiveLesson(targetLesson);
    setModalOpen(true);
  };

  const modalLessons = [
    ...(course?.videoUrl
      ? [
          {
            id: "intro",
            title: `${course.title} — Intro Preview`,
            duration: course.duration || "Intro",
            videoUrl: course.videoUrl,
          },
        ]
      : []),
    ...(course?.chapters || []).flatMap((ch) => ch.lessons || []),
  ];

  return (
    <div className="flex min-w-0 flex-col space-y-4 p-3.5 sm:space-y-6 sm:p-6 lg:h-full lg:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/admin" },
            { label: "Courses", to: "/admin/courses" },
            { label: course?.title || "Course Details" },
          ]}
          backTo="/admin/courses"
          backLabel="Back to Courses"
        />

        {course && (
          <div className="flex items-center gap-2 sm:gap-2.5 ">
            <button
              type="button"
              disabled={actionLoading || course.status === "approved"}
              onClick={() => handleStatusChange("approved")}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {course.status === "approved" ? "Approved" : "Approve"}
            </button>
            <button
              type="button"
              disabled={actionLoading || course.status === "changes_requested"}
              onClick={() => handleStatusChange("changes_requested")}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              {course.status === "changes_requested"
                ? "Changes Requested"
                : "Request Changes"}
            </button>
            <button
              type="button"
              disabled={actionLoading || course.status === "rejected"}
              onClick={() => handleStatusChange("rejected")}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <XCircle className="h-3.5 w-3.5" />
              {course.status === "rejected" ? "Rejected" : "Reject"}
            </button>
          </div>
        )}
      </div>

      {loading && !course ? (
        <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
          <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
          Loading course details...
        </div>
      ) : !course ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          Course record not found.
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          {/* Left: Interactive Thumbnail + Course Summary */}
          <div className="min-w-0 lg:col-span-7 lg:h-full lg:overflow-y-auto lg:pr-1">
            <CourseDetailsSidebarCard
              course={course}
              onPreviewClick={() => handleOpenPreview()}
              onStatusChange={handleStatusChange}
            />
          </div>

          {/* Right: Course Curriculum & Outcomes Listing */}
          <div className="min-w-0 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-1">
            <CourseCurriculumSection
              course={course}
              chapters={course.chapters}
              loading={loading}
              quizMap={lessonQuizMap}
              courseQuiz={courseQuiz}
              showModerationStatus={true}
              onPlayLesson={handleOpenPreview}
              onViewQuiz={handleOpenQuizOverview}
            />
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      <CourseVideoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        course={course}
        lessons={modalLessons}
        activeLesson={activeLesson}
        onSelectLesson={setActiveLesson}
      />

      {/* Reject Reason Modal */}
      <RejectCourseModal
        open={rejectModalOpen}
        courseTitle={course?.title}
        loading={actionLoading}
        onClose={() => setRejectModalOpen(false)}
        onConfirm={handleConfirmReject}
      />

      {/* Request Changes Modal */}
      <RejectCourseModal
        open={changesModalOpen}
        courseTitle={course?.title}
        heading="Request Course Changes"
        confirmLabel="Send Correction Request"
        placeholder="Describe the changes needed (e.g. update section titles, add prerequisites, improve thumbnail)..."
        loading={actionLoading}
        onClose={() => setChangesModalOpen(false)}
        onConfirm={handleConfirmChanges}
      />

      {/* Quiz Overview Modal */}
      <AdminQuizOverviewModal
        open={quizOverview.open}
        quiz={quizOverview.quiz}
        chapterTitle={quizOverview.chapterTitle}
        onClose={() =>
          setQuizOverview({ open: false, quiz: null, chapterTitle: "" })
        }
      />
    </div>
  );
}
