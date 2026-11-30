import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  FolderKanban,
  PlayCircle,
  Star,
  Upload,
  Users,
  Video,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import CourseCard from "../../components/User/CourseCard";
import { useAuth } from "../../context/AuthContext";
import {
  getInstructorCourseLessons,
  getInstructorCourses,
} from "../../services/instructorCourseService";

export const InstructorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const profile = user?.profile || {};
  const firstName = profile.firstName || "Educator";
  const isApproved = user?.isApproved === true;

  const courses = useMemo(() => getInstructorCourses(user), [user]);

  const stats = useMemo(() => {
    const published = courses.filter((c) => c.status !== "draft");
    const totalVideos = courses.reduce(
      (sum, c) => sum + getInstructorCourseLessons(c).length,
      0
    );
    const totalEnrolled = courses.reduce(
      (sum, c) => sum + (Number(c.enrolledCount) || 0),
      0
    );
    const avgRating =
      courses.length > 0
        ? (
            courses.reduce((sum, c) => sum + (Number(c.rating) || 0), 0) /
            courses.length
          ).toFixed(1)
        : "0.0";

    return {
      publishedCount: published.length,
      draftCount: courses.length - published.length,
      totalVideos,
      totalEnrolled,
      avgRating,
    };
  }, [courses]);

  const recentCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = courses.filter((c) => c.status !== "draft");
    if (!query) return list.slice(0, 4);
    return list
      .filter(
        (c) =>
          c.title.toLowerCase().includes(query) ||
          c.gradeLabel.toLowerCase().includes(query) ||
          c.category?.toLowerCase().includes(query)
      )
      .slice(0, 4);
  }, [courses, searchQuery]);

  const recentVideos = useMemo(() => {
    return courses
      .flatMap((course) =>
        getInstructorCourseLessons(course).map((lesson) => ({
          ...lesson,
          courseId: course.id,
          courseTitle: course.title,
          gradeLabel: course.gradeLabel,
        }))
      )
      .slice(0, 5);
  }, [courses]);

  return (
    <InstructorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-1 flex-col overflow-hidden bg-white">
          {/* Fixed Top Greeting & Studio Actions Toolbar */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Welcome back, {firstName}! 👋
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isApproved
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-amber-500/15 text-amber-700"
                  }`}
                >
                  {isApproved ? "Approved Educator" : "Pending Approval"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                {profile.subjectSpecialization
                  ? `${profile.subjectSpecialization} • Manage your courses, video lessons, and student reach.`
                  : "Upload lesson videos, manage courses, and preview your educator catalog."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/instructor/manage"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <FolderKanban className="h-3.5 w-3.5" />
                Manage Courses
              </Link>
              <Link
                to="/instructor/manage?tab=upload"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Video
              </Link>
            </div>
          </div>

          {/* Scrollable Home Content */}
          <div className="flex-1 space-y-6 overflow-y-auto px-4 pt-3.5 pb-5 sm:px-5 sm:pt-4">
            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <div className="rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Published Courses
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#f0440a] shadow-xs">
                    <BookOpen className="h-4 w-4" />
                  </span>
                </div>
                <p className="headfont mt-2 text-2xl font-bold text-slate-900">
                  {stats.publishedCount}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {stats.draftCount > 0
                    ? `${stats.draftCount} saved as draft`
                    : "All courses live"}
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Uploaded Videos
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#f0440a] shadow-xs">
                    <Video className="h-4 w-4" />
                  </span>
                </div>
                <p className="headfont mt-2 text-2xl font-bold text-slate-900">
                  {stats.totalVideos}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Across {courses.length} courses
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Students Enrolled
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#f0440a] shadow-xs">
                    <Users className="h-4 w-4" />
                  </span>
                </div>
                <p className="headfont mt-2 text-2xl font-bold text-slate-900">
                  {stats.totalEnrolled.toLocaleString("en-IN")}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Active learners across batches
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Average Rating
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-amber-500 shadow-xs">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  </span>
                </div>
                <p className="headfont mt-2 text-2xl font-bold text-slate-900">
                  {stats.avgRating}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Student course feedback
                </p>
              </div>
            </div>

            {/* Uploaded Courses Preview (Reusing User CourseCard component) */}
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                    Your Uploaded Courses
                  </h2>
                  <p className="text-xs text-slate-500">
                    Preview how your published courses appear to KiddoLearn students.
                  </p>
                </div>
                <Link
                  to="/instructor/courses"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#f0440a] transition hover:text-[#cf3607]"
                >
                  View Course Page
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-12 text-center">
                  <BookOpen className="h-9 w-9 text-slate-300" />
                  <p className="mt-2.5 text-sm font-bold text-slate-900">
                    No published courses yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Upload your first video course from the Course & Video Studio.
                  </p>
                  <Link
                    to="/instructor/manage?tab=upload"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Create Course & Upload Video
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
                  {recentCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      onExplore={(selected) =>
                        navigate(`/instructor/courses/${selected.id}`, {
                          state: { course: selected },
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Recent Uploaded Lesson Videos */}
            {recentVideos.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="headfont text-base font-bold text-slate-900">
                      Recent Uploaded Lesson Videos
                    </h2>
                    <p className="text-xs text-slate-500">
                      Quick overview of your latest recorded lessons.
                    </p>
                  </div>
                  <Link
                    to="/instructor/manage"
                    className="text-xs font-bold text-[#f0440a] hover:text-[#cf3607]"
                  >
                    Manage All Videos
                  </Link>
                </div>

                <ul className="mt-3 divide-y divide-slate-100">
                  {recentVideos.map((lesson) => (
                    <li
                      key={`${lesson.courseId}-${lesson.id}`}
                      onClick={() =>
                        navigate(`/instructor/courses/${lesson.courseId}`)
                      }
                      className="flex cursor-pointer items-center justify-between gap-3 py-2.5 transition-colors hover:bg-slate-50/80 rounded-xl px-2"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#f0440a]">
                          <PlayCircle className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {lesson.title}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {lesson.courseTitle} • {lesson.gradeLabel}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-500">
                        {lesson.fileSize && (
                          <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] sm:inline">
                            {lesson.fileSize}
                          </span>
                        )}
                        <span>{lesson.duration}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </InstructorLayout>
  );
};

export default InstructorDashboard;
