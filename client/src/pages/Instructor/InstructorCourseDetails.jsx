import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  Film,
  Layers,
  PlayCircle,
  Star,
  Upload,
  Users,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import { useAuth } from "../../context/AuthContext";
import {
  getInstructorCourseById,
  getInstructorCourseLessons,
  getLessonVideoUrl,
} from "../../services/instructorCourseService";

export const InstructorCourseDetails = () => {
  const { courseId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLesson, setActiveLesson] = useState(null);

  const course =
    getInstructorCourseById(courseId, user) ||
    (location.state?.course?.id === courseId ? location.state.course : null);

  const allLessons = useMemo(
    () => getInstructorCourseLessons(course),
    [course]
  );

  const selectedLesson = activeLesson || allLessons[0] || null;
  const videoSrc = getLessonVideoUrl(selectedLesson);

  const discountPercent =
    course?.originalFee && course.originalFee > course.fee
      ? Math.round(
          ((course.originalFee - course.fee) / course.originalFee) * 100
        )
      : 0;

  return (
    <InstructorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-6 p-5 sm:p-7">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/instructor" },
            { label: "Courses", to: "/instructor/courses" },
            { label: course ? course.title : "Course Details" },
          ]}
          backTo="/instructor/courses"
          backLabel="Back to Courses"
        />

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
              Back to Uploaded Courses
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Main Content */}
            <div className="space-y-6 lg:col-span-8">
              {/* Video Preview Player for Uploaded Lesson */}
              {selectedLesson && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white shadow-sm">
                  {videoSrc ? (
                    <video
                      key={videoSrc}
                      src={videoSrc}
                      controls
                      className="aspect-video w-full bg-black object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 to-slate-950 px-6 py-10 text-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f0440a] text-white shadow-md">
                        <Film className="h-5 w-5" />
                      </span>
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                        Uploaded Lesson Preview • {selectedLesson.duration}
                      </p>
                      <h2 className="headfont text-base font-bold text-white sm:text-lg">
                        {selectedLesson.title}
                      </h2>
                      <p className="max-w-md text-xs text-slate-300">
                        {selectedLesson.videoName
                          ? `Video file: ${selectedLesson.videoName}${
                              selectedLesson.fileSize
                                ? ` (${selectedLesson.fileSize})`
                                : ""
                            }`
                          : "Select or upload a local video file in Course & Video Studio to stream it directly here."}
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3 text-xs text-slate-300">
                    <span className="truncate font-semibold text-white">
                      {selectedLesson.title}
                    </span>
                    <span className="shrink-0">{selectedLesson.duration}</span>
                  </div>
                </div>
              )}

              {/* Cover & Summary */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="relative h-52 w-full bg-slate-100 sm:h-64">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {course.gradeLabel && (
                        <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-900 shadow-xs">
                          {course.gradeLabel}
                        </span>
                      )}
                      {course.category && (
                        <span className="rounded-full bg-[#f0440a] px-3 py-1 text-xs font-semibold text-white shadow-xs">
                          {course.category}
                        </span>
                      )}
                    </div>
                    {course.duration && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                        <Clock className="h-3.5 w-3.5" />
                        {course.duration}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <strong className="text-slate-900">
                        {course.rating.toFixed(1)}
                      </strong>
                      <span className="text-slate-400">
                        ({course.reviewCount.toLocaleString("en-IN")} reviews)
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-[#f0440a]" />
                      <strong className="text-slate-900">
                        {course.enrolledCount.toLocaleString("en-IN")}
                      </strong>
                      <span>students enrolled</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-4 w-4 text-slate-400" />
                      <span>{allLessons.length} uploaded video lessons</span>
                    </span>
                  </div>

                  <div>
                    <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                      {course.title}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {course.overview || course.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Learning Outcomes */}
              {course.highlights?.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <h2 className="headfont text-base font-bold text-slate-900">
                    Course Highlights
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {course.highlights.map((point, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f0440a]" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Curriculum & Uploaded Video Lessons */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="headfont text-base font-bold text-slate-900">
                    Uploaded Curriculum & Videos
                  </h2>
                  <Link
                    to={`/instructor/manage?edit=${course.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f0440a] hover:text-[#cf3607]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Add Video Lesson
                  </Link>
                </div>

                {course.curriculum?.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {course.curriculum.map((mod, mIdx) => (
                      <div
                        key={mIdx}
                        className="overflow-hidden rounded-xl border border-slate-200"
                      >
                        <div className="flex items-center justify-between gap-3 bg-slate-50 px-4 py-3">
                          <h3 className="text-sm font-bold text-slate-900">
                            {mod.title}
                          </h3>
                          <span className="shrink-0 text-xs font-semibold text-slate-500">
                            {mod.lessons?.length || 0} videos
                          </span>
                        </div>
                        <ul className="divide-y divide-slate-100 bg-white">
                          {(mod.lessons || []).map((lesson) => {
                            const isCurrent = selectedLesson?.id === lesson.id;
                            return (
                              <li
                                key={lesson.id}
                                onClick={() => setActiveLesson(lesson)}
                                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors sm:text-sm ${
                                  isCurrent
                                    ? "bg-indigo-50/70"
                                    : "hover:bg-slate-50"
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <PlayCircle className="h-4 w-4 shrink-0 text-[#f0440a]" />
                                  <span className="truncate font-medium text-slate-900">
                                    {lesson.title}
                                  </span>
                                </span>
                                <span className="shrink-0 text-xs font-medium text-slate-500">
                                  {lesson.duration}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-500">
                    No lesson videos uploaded yet.
                  </p>
                )}
              </div>
            </div>

            {/* Right Studio Action Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-4 space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Course Status
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      course.status === "draft"
                        ? "bg-amber-500/15 text-amber-700"
                        : "bg-emerald-500/15 text-emerald-700"
                    }`}
                  >
                    {course.status === "draft" ? "Draft" : "Published"}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Student Fee
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                    {course.originalFee && course.originalFee > course.fee && (
                      <span className="text-base font-medium text-slate-400 line-through">
                        ₹{course.originalFee.toLocaleString("en-IN")}
                      </span>
                    )}
                    <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                      ₹{course.fee.toLocaleString("en-IN")}
                    </span>
                    {discountPercent > 0 && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        {discountPercent}% OFF
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Link
                    to={`/instructor/manage?edit=${course.id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#f0440a] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit & Upload Videos
                  </Link>
                  <Link
                    to="/instructor/manage"
                    className="flex w-full items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                  >
                    Manage All Courses
                  </Link>
                </div>

                <div className="space-y-3 border-t border-slate-200 pt-4 text-xs text-slate-600">
                  <p className="font-bold uppercase tracking-wider text-slate-500">
                    Course Summary
                  </p>
                  <div className="flex items-center justify-between">
                    <span>Total Duration</span>
                    <span className="font-semibold text-slate-900">
                      {course.duration}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Uploaded Videos</span>
                    <span className="font-semibold text-slate-900">
                      {allLessons.length} videos
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Students Enrolled</span>
                    <span className="font-semibold text-slate-900">
                      {course.enrolledCount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </InstructorLayout>
  );
};

export default InstructorCourseDetails;
