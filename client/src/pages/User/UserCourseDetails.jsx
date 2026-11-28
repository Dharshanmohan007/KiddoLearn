import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Award,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  Layers,
  PlayCircle,
  Star,
  Users,
} from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import { getCourseById, getCourseLessons } from "../../data/coursesData";
import {
  enrollInCourse,
  getCourseWatchProgress,
  getEnrolledCourseIds,
  getSavedCourseIds,
  getWatchedMap,
  toggleLessonWatched,
  toggleSavedCourseId,
} from "../../services/learningService";

export const UserCourseDetails = () => {
  const { courseId } = useParams();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [savedIds, setSavedIds] = useState(getSavedCourseIds);
  const [enrolledIds, setEnrolledIds] = useState(getEnrolledCourseIds);
  const [watchedMap, setWatchedMap] = useState(getWatchedMap);
  const [activeLesson, setActiveLesson] = useState(null);

  const course =
    getCourseById(courseId) ||
    (location.state?.course?.id === courseId ? location.state.course : null);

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
  const isEnrolled = course ? enrolledIds.includes(course.id) : false;

  const allLessons = useMemo(() => getCourseLessons(course), [course]);
  const progress = useMemo(
    () => getCourseWatchProgress(course, watchedMap),
    [course, watchedMap]
  );

  const nextUnwatchedLesson = useMemo(() => {
    const watchedSet = new Set(progress.watchedIds);
    return (
      allLessons.find((lesson) => !watchedSet.has(lesson.id)) ||
      allLessons[0] ||
      null
    );
  }, [allLessons, progress.watchedIds]);

  const handleToggleSave = () => {
    if (!course) return;
    const { next, isSaved: nowSaved } = toggleSavedCourseId(course.id);
    setSavedIds(next);
    toast.success(
      nowSaved
        ? `Saved "${course.title}"`
        : `Removed "${course.title}" from saved courses`
    );
  };

  const handleEnroll = () => {
    if (!course) return;
    if (isEnrolled) {
      if (nextUnwatchedLesson) {
        handleWatchLesson(nextUnwatchedLesson);
      }
      return;
    }
    const next = enrollInCourse(course.id);
    setEnrolledIds(next);
    toast.success(
      `Purchased & enrolled in "${course.title}"! Added to My Learning.`
    );
  };

  const handleWatchLesson = (lesson) => {
    if (!course || !lesson) return;
    setActiveLesson(lesson);
    if (!progress.watchedIds.includes(lesson.id)) {
      const nextMap = toggleLessonWatched(course.id, lesson.id, true);
      setWatchedMap(nextMap);
      toast.success(`Watched "${lesson.title}"`);
    }
  };

  const handleToggleWatchedStatus = (e, lesson) => {
    e.stopPropagation();
    if (!course) return;
    const nextMap = toggleLessonWatched(course.id, lesson.id);
    setWatchedMap(nextMap);
  };

  const discountPercent =
    course?.originalFee && course.originalFee > course.fee
      ? Math.round(
          ((course.originalFee - course.fee) / course.originalFee) * 100
        )
      : 0;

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

  const showWatchTracking =
    isMyLearningView || isEnrolled || progress.watchedCount > 0;

  return (
    <UserLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="space-y-6 p-5 sm:p-7">
        <Breadcrumbs
          items={breadcrumbItems}
          backTo={backTarget}
          backLabel={isMyLearningView ? "Back to My Learning" : "Back to Courses"}
        />

        {!course ? (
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
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Main Course Content */}
            <div className="space-y-6 lg:col-span-8">
              {/* Active Lesson Player Preview (opens when a lesson is selected) */}
              {activeLesson && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white shadow-sm">
                  <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f0440a] text-white shadow-md">
                        <PlayCircle className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-300">
                          Now Watching • {activeLesson.duration}
                        </p>
                        <h2 className="headfont mt-0.5 text-base font-bold text-white sm:text-lg">
                          {activeLesson.title}
                        </h2>
                        <p className="mt-1 text-xs text-slate-300">
                          Lesson marked as watched ({progress.watchedCount} of{" "}
                          {progress.totalCount} completed).
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveLesson(null)}
                      className="self-start cursor-pointer rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 sm:self-center"
                    >
                      Close Player
                    </button>
                  </div>
                </div>
              )}

              {/* Watch Progress Summary Card (prominent in My Learning & enrolled views) */}
              {showWatchTracking && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Course Watch Progress
                      </p>
                      <h2 className="headfont mt-0.5 text-lg font-bold text-slate-900">
                        {progress.watchedCount} of {progress.totalCount} lessons
                        watched ({progress.percentage}%)
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          progress.isCompleted
                            ? "bg-emerald-500/15 text-emerald-700"
                            : "bg-indigo-50 text-[#f0440a]"
                        }`}
                      >
                        {progress.isCompleted
                          ? "Completed"
                          : `${
                              progress.totalCount - progress.watchedCount
                            } remaining`}
                      </span>
                      {nextUnwatchedLesson && (
                        <button
                          type="button"
                          onClick={() => handleWatchLesson(nextUnwatchedLesson)}
                          className="cursor-pointer rounded-full bg-[#f0440a] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
                        >
                          {progress.isCompleted
                            ? "Rewatch Lesson"
                            : progress.watchedCount > 0
                            ? "Resume Next"
                            : "Start Watching"}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      style={{ width: `${progress.percentage}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        progress.isCompleted ? "bg-emerald-500" : "bg-[#f0440a]"
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* Hero Summary & Cover */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="relative h-56 w-full bg-slate-100 sm:h-72">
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
                  {/* Meta Stats Row */}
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
                        {(
                          course.enrolledCount ?? course.reviewCount
                        ).toLocaleString("en-IN")}
                      </strong>
                      <span>students enrolled</span>
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-4 w-4 text-slate-400" />
                      <span>{progress.totalCount} structured lessons</span>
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

              {/* What You Will Learn */}
              {course.highlights?.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <h2 className="headfont text-base font-bold text-slate-900">
                    What you will learn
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

              {/* Interactive Course Curriculum (click any lesson to watch/track) */}
              {course.curriculum?.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="headfont text-base font-bold text-slate-900">
                      Course Curriculum
                    </h2>
                    <span className="text-xs font-medium text-slate-500">
                      {progress.watchedCount}/{progress.totalCount} watched •{" "}
                      {course.duration}
                    </span>
                  </div>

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
                            {mod.duration}
                          </span>
                        </div>
                        <ul className="divide-y divide-slate-100 bg-white">
                          {mod.lessons.map((lesson) => {
                            const lessonWatched = progress.watchedIds.includes(
                              lesson.id
                            );
                            const isCurrent = activeLesson?.id === lesson.id;
                            return (
                              <li
                                key={lesson.id}
                                onClick={() => handleWatchLesson(lesson)}
                                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors sm:text-sm ${
                                  isCurrent
                                    ? "bg-indigo-50/70"
                                    : "hover:bg-slate-50"
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  {lessonWatched ? (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                  ) : (
                                    <PlayCircle className="h-4 w-4 shrink-0 text-[#f0440a]" />
                                  )}
                                  <span
                                    className={`truncate ${
                                      lessonWatched
                                        ? "font-medium text-slate-900"
                                        : "text-slate-700"
                                    }`}
                                  >
                                    {lesson.title}
                                  </span>
                                </span>

                                <div className="flex shrink-0 items-center gap-2.5">
                                  <span className="text-xs font-medium text-slate-400">
                                    {lesson.duration}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      handleToggleWatchedStatus(e, lesson)
                                    }
                                    className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                                      lessonWatched
                                        ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25"
                                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-[#f0440a]"
                                    }`}
                                  >
                                    {lessonWatched ? "Watched" : "Mark Watched"}
                                  </button>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Instructor Card */}
              {course.instructor && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <h2 className="headfont text-base font-bold text-slate-900">
                    Your Instructor
                  </h2>
                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
                    <img
                      src={course.instructor.avatar}
                      alt={course.instructor.name}
                      className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-slate-900">
                        {course.instructor.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#f0440a]">
                        {course.instructor.designation}
                      </p>
                      {course.instructor.experience && (
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {course.instructor.experience}
                        </p>
                      )}
                      {course.instructor.bio && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {course.instructor.bio}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Enrollment & Pricing Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-4 space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
                {isEnrolled || isMyLearningView ? (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {isEnrolled ? "Purchased & Enrolled" : "Watched Summary"}
                    </p>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-2xl font-extrabold text-slate-900">
                        {progress.watchedCount}/{progress.totalCount} Watched
                      </span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        {progress.percentage}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        style={{ width: `${progress.percentage}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          progress.isCompleted ? "bg-emerald-500" : "bg-[#f0440a]"
                        }`}
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Course Fee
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
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleEnroll}
                    className={`w-full cursor-pointer rounded-full px-5 py-3 text-sm font-bold text-white shadow-md transition ${
                      isEnrolled
                        ? "bg-emerald-600 shadow-emerald-600/20 hover:bg-emerald-700"
                        : "bg-[#f0440a] shadow-[#f0440a]/25 hover:bg-[#cf3607]"
                    }`}
                  >
                    {isEnrolled
                      ? progress.isCompleted
                        ? "Completed • Rewatch Lessons"
                        : "Continue Watching"
                      : "Buy & Join Course Now"}
                  </button>

                  {isEnrolled && !isMyLearningView && (
                    <Link
                      to="/student/my-learning"
                      className="flex w-full items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                    >
                      Open in My Learning
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleSave}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${
                        isSaved
                          ? "fill-[#f0440a] text-[#f0440a]"
                          : "text-slate-600"
                      }`}
                    />
                    {isSaved ? "Saved to Your List" : "Save Course for Later"}
                  </button>
                </div>

                <div className="space-y-3 border-t border-slate-200 pt-4 text-xs text-slate-600">
                  <p className="font-bold uppercase tracking-wider text-slate-500">
                    This course includes
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      Total Duration
                    </span>
                    <span className="font-semibold text-slate-900">
                      {course.duration}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-slate-400" />
                      Lessons Watched
                    </span>
                    <span className="font-semibold text-slate-900">
                      {progress.watchedCount} / {progress.totalCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-400" />
                      Students Enrolled
                    </span>
                    <span className="font-semibold text-slate-900">
                      {(
                        course.enrolledCount ?? course.reviewCount
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-slate-400" />
                      Completion Certificate
                    </span>
                    <span className="font-semibold text-slate-900">
                      Included
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default UserCourseDetails;
