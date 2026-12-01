import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { CheckCircle2, XCircle } from "lucide-react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseCurriculumSection from "../../components/Admin/CourseCurriculumSection";
import { SAMPLE_COURSES } from "../../components/Admin/CourseManagementPanel";

const PREVIEW_LESSONS = [
  {
    id: "l1",
    title: "Welcome to the Course & Syllabus Roadmap",
    duration: "04:20",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  },
  {
    id: "l4",
    title: "Step-by-Step Method Breakdown",
    duration: "24:10",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  },
];

export default function AdminCourseDetails({ courseId }) {
  const location = useLocation();
  const initialCourse =
    location.state?.course ||
    SAMPLE_COURSES.find((c) => String(c.id) === String(courseId)) ||
    null;

  const [course, setCourse] = useState(initialCourse);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState(PREVIEW_LESSONS[0]);

  const handleStatusChange = (nextStatus) => {
    if (!course) return;
    setCourse((prev) => (prev ? { ...prev, status: nextStatus } : prev));
    if (nextStatus === "approved") toast.success("Course approved!");
    else toast.warn("Course rejected!");
  };

  const handleOpenPreview = (lesson = PREVIEW_LESSONS[0]) => {
    setActiveLesson(lesson);
    setModalOpen(true);
  };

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
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              disabled={course.status === "approved"}
              onClick={() => handleStatusChange("approved")}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {course.status === "approved" ? "Approved" : "Approve"}
            </button>
            <button
              type="button"
              disabled={course.status === "rejected"}
              onClick={() => handleStatusChange("rejected")}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <XCircle className="h-3.5 w-3.5" />
              {course.status === "rejected" ? "Rejected" : "Reject"}
            </button>
          </div>
        )}
      </div>

      {!course ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          Course record not found.
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          {/* Left: Interactive Thumbnail + Course Summary */}
          <div className="min-w-0 lg:col-span-7 lg:h-full lg:overflow-y-auto lg:pr-1">
            <CourseDetailsSidebarCard
              course={course}
              onPreviewClick={() => handleOpenPreview(PREVIEW_LESSONS[0])}
              onStatusChange={handleStatusChange}
            />
          </div>

          {/* Right: Course Curriculum & Outcomes Listing */}
          <div className="min-w-0 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-1">
            <CourseCurriculumSection
              course={course}
              onPlayLesson={(lesson) =>
                handleOpenPreview({
                  id: lesson.id,
                  title: lesson.title,
                  duration: lesson.duration,
                  videoUrl: PREVIEW_LESSONS[0].videoUrl,
                })
              }
            />
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      <CourseVideoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        course={course}
        lessons={PREVIEW_LESSONS}
        activeLesson={activeLesson}
        onSelectLesson={setActiveLesson}
      />
    </div>
  );
}
