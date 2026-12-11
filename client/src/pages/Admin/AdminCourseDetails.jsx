import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseCurriculumSection from "../../components/Admin/CourseCurriculumSection";
import RejectCourseModal from "../../components/Admin/RejectCourseModal";
import {
  approveVideoApi,
  rejectVideoApi,
  updateInstructorCourseApi,
} from "../../services/instructorApiService";
import { buildCourseResourcesWithModeration } from "../../utils/lessonModerationHelpers";
import { normalizeCourse } from "../../utils/courseNormalizer";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function AdminCourseDetails({ courseId }) {
  const location = useLocation();
  const [course, setCourse] = useState(location.state?.course || null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionLoadingLessonId, setActionLoadingLessonId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);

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

  const submitStatusChange = async (nextStatus, reason = "") => {
    if (!course) return false;
    const action = nextStatus === "approved" ? "approve" : "reject";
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
          nextStatus === "rejected" ? JSON.stringify({ reason }) : undefined,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Failed to ${action} course`);

      const hasApprovedLessons = Number(course.approvedVideosCount || 0) > 0;
      const desiredPublishStatus =
        nextStatus === "approved" && hasApprovedLessons ? "published" : "draft";

      if (
        (nextStatus === "approved" && !hasApprovedLessons && data?.data?.status !== "draft") ||
        (nextStatus === "rejected" && data?.data?.status === "published")
      ) {
        await updateInstructorCourseApi(course.id, {
          status: desiredPublishStatus,
          resources: buildCourseResourcesWithModeration(
            course.rawResources || course.resources || [],
            {
              approvedCount: course.approvedVideosCount || 0,
              pendingCount: course.pendingVideosCount || 0,
              rejectedCount: course.rejectedVideosCount || 0,
            }
          ),
        }).catch(() => {});
      }

      setCourse((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatus,
              courseStatus: desiredPublishStatus,
              rejectionReason: nextStatus === "rejected" ? reason : "",
            }
          : prev
      );
      if (nextStatus === "approved") toast.success("Course approved!");
      else toast.warn("Course rejected!");
      return true;
    } catch (err) {
      toast.error(err.message || "Failed to update course status");
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const updateCourseLessonModeration = (updatedVideo, nextCourseStatus) => {
    setCourse((prev) => {
      if (!prev) return prev;
      const nextChapters = (prev.chapters || []).map((ch) => ({
        ...ch,
        lessons: (ch.lessons || []).map((lesson) =>
          lesson.id === updatedVideo.id
            ? {
                ...lesson,
                approvalStatus: updatedVideo.approvalStatus,
                rejectionReason: updatedVideo.rejectionReason || "",
                rawResources: updatedVideo.rawResources || lesson.rawResources,
                resources: updatedVideo.resources || lesson.resources,
              }
            : lesson
        ),
      }));

      let approvedVideosCount = 0;
      let pendingVideosCount = 0;
      let rejectedVideosCount = 0;
      nextChapters.forEach((ch) => {
        (ch.lessons || []).forEach((lesson) => {
          const st = String(lesson.approvalStatus || "pending").toLowerCase();
          if (st === "approved") approvedVideosCount += 1;
          else if (st === "rejected") rejectedVideosCount += 1;
          else pendingVideosCount += 1;
        });
      });

      const stats = {
        approvedCount: approvedVideosCount,
        pendingCount: pendingVideosCount,
        rejectedCount: rejectedVideosCount,
      };

      return {
        ...prev,
        chapters: nextChapters,
        courseStatus:
          nextCourseStatus ||
          (prev.status === "approved" && approvedVideosCount > 0
            ? "published"
            : "draft"),
        rawResources: buildCourseResourcesWithModeration(
          prev.rawResources || prev.resources || [],
          stats
        ),
        hasLessonModerationMeta: true,
        approvedVideosCount,
        pendingVideosCount,
        rejectedVideosCount,
      };
    });
  };

  const handleStatusChange = async (nextStatus) => {
    if (nextStatus === "rejected") {
      setRejectTarget({ type: "course" });
      return;
    }
    await submitStatusChange(nextStatus);
  };

  const handleApproveLesson = async (lesson) => {
    if (!lesson?.id) return;
    setActionLoadingLessonId(lesson.id);
    try {
      const res = await approveVideoApi(lesson.id, {
        lesson,
        course,
        chapters: course?.chapters || [],
      });
      updateCourseLessonModeration(res.video, res.courseStatus);
      toast.success(
        res.autoPublished
          ? `Lesson "${lesson.title}" approved! Course is now automatically published.`
          : `Lesson "${lesson.title}" approved!`
      );
    } catch (err) {
      toast.error(err?.message || "Failed to approve lesson");
    } finally {
      setActionLoadingLessonId(null);
    }
  };

  const handleRejectLesson = (lesson) => {
    if (!lesson?.id) return;
    setRejectTarget({ type: "lesson", lesson });
  };

  const handleConfirmReject = async (reason) => {
    if (rejectTarget?.type === "lesson" && rejectTarget.lesson?.id) {
      const targetLesson = rejectTarget.lesson;
      setActionLoadingLessonId(targetLesson.id);
      try {
        const wasPublished = course?.courseStatus === "published";
        const res = await rejectVideoApi(targetLesson.id, reason, {
          lesson: targetLesson,
          course,
          chapters: course?.chapters || [],
        });
        updateCourseLessonModeration(res.video, res.courseStatus);
        if (wasPublished && res.courseStatus === "draft") {
          toast.info(
            `Lesson "${targetLesson.title}" rejected. Course reverted to draft until an approved lesson exists.`
          );
        } else {
          toast.warn(`Lesson "${targetLesson.title}" rejected.`);
        }
        setRejectTarget(null);
      } catch (err) {
        toast.error(err?.message || "Failed to reject lesson");
      } finally {
        setActionLoadingLessonId(null);
      }
      return;
    }

    const ok = await submitStatusChange("rejected", reason);
    if (ok) setRejectTarget(null);
  };

  const handleOpenPreview = (lesson) => {
    const targetLesson =
      lesson && (lesson.videoUrl || lesson.id)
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
    ...(course?.chapters || []).flatMap((ch) =>
      (ch.lessons || []).filter((l) => Boolean(l.videoUrl || l.id))
    ),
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
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {course.status === "approved" && (
              course.courseStatus === "published" ||
              Number(course.approvedVideosCount) > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  Published • Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  <Clock className="h-3 w-3 text-amber-600" />
                  Awaiting Lesson Approval
                </span>
              )
            )}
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
              showLessonStatusTabs={true}
              adminModeration={{
                actionLoadingId: actionLoadingLessonId,
                onApproveLesson: handleApproveLesson,
                onRejectLesson: handleRejectLesson,
              }}
              onPlayLesson={handleOpenPreview}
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
        open={Boolean(rejectTarget)}
        heading={
          rejectTarget?.type === "lesson" ? "Reject Lesson" : "Reject Course"
        }
        confirmLabel={
          rejectTarget?.type === "lesson" ? "Reject Lesson" : "Confirm Reject"
        }
        placeholder={
          rejectTarget?.type === "lesson"
            ? "Explain why this lesson video is being rejected (e.g. unclear audio, off-topic content, playback issue)..."
            : undefined
        }
        courseTitle={
          rejectTarget?.type === "lesson"
            ? rejectTarget.lesson?.title
            : course?.title
        }
        loading={
          rejectTarget?.type === "lesson"
            ? Boolean(actionLoadingLessonId)
            : actionLoading
        }
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}
