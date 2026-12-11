import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, Loader2 } from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import CourseCard from "../../components/User/CourseCard";
import CourseFilterBar from "../../components/User/CourseFilterBar";
import CourseFeedbackModal from "../../components/User/CourseFeedbackModal";
import { useAuth } from "../../context/AuthContext";
import {
  buildMyLearningEntries,
  fetchEnrolledCoursesApi,
  fetchMyFeedbackApi,
  fetchMyProgressApi,
  fetchSavedCoursesApi,
  toggleSaveCourseApi,
} from "../../services/studentApiService";
import {
  DEFAULT_COURSE_FILTERS,
  filterAndSortCourses,
} from "../../utils/courseFilters";

const LEARNING_TABS = [
  { id: "all", label: "All" },
  { id: "purchased", label: "Purchased" },
  { id: "watched", label: "Watched" },
  { id: "completed", label: "Completed" },
];

export const UserMyLearning = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState(DEFAULT_COURSE_FILTERS);
  const [filterTab, setFilterTab] = useState("all");
  const [savedIds, setSavedIds] = useState([]);
  const [learningEntries, setLearningEntries] = useState([]);
  const [feedbackByCourse, setFeedbackByCourse] = useState({});
  const [feedbackTargetCourse, setFeedbackTargetCourse] = useState(null);
  const [checkingFeedback, setCheckingFeedback] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchMyProgressApi(user),
      fetchEnrolledCoursesApi(user),
      fetchSavedCoursesApi(user),
      user ? fetchMyFeedbackApi() : Promise.resolve([]),
    ])
      .then(([progressRes, enrolledRes, savedRes, myFeedbackRes]) => {
        if (!active) return;
        const progressItems =
          progressRes.status === "fulfilled" && Array.isArray(progressRes.value)
            ? progressRes.value
            : [];
        const enrolledCourses =
          enrolledRes.status === "fulfilled" && Array.isArray(enrolledRes.value)
            ? enrolledRes.value
            : [];
        const savedCourses =
          savedRes.status === "fulfilled" && Array.isArray(savedRes.value)
            ? savedRes.value
            : [];
        const myFeedbackList =
          myFeedbackRes.status === "fulfilled" && Array.isArray(myFeedbackRes.value)
            ? myFeedbackRes.value
            : [];

        const nextFeedbackMap = {};
        myFeedbackList.forEach((fb) => {
          const cid = String(fb?.course?._id || fb?.course || "");
          if (cid) nextFeedbackMap[cid] = fb;
        });

        const visibleProgressItems =
          enrolledRes.status === "fulfilled"
            ? progressItems.filter((item) =>
                enrolledCourses.some((c) => c.id === String(item.courseId))
              )
            : progressItems;

        setLearningEntries(
          buildMyLearningEntries({
            progressItems: visibleProgressItems,
            enrolledCourses,
            user,
          })
        );
        setSavedIds(savedCourses.map((c) => c.id));
        setFeedbackByCourse(nextFeedbackMap);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleToggleSave = async (course) => {
    const wasSaved = savedIds.includes(course.id);
    try {
      await toggleSaveCourseApi(course.id, !wasSaved);
      setSavedIds((prev) =>
        wasSaved ? prev.filter((id) => id !== course.id) : [...prev, course.id]
      );
      toast.success(
        !wasSaved
          ? `Saved "${course.title}"`
          : `Removed "${course.title}" from saved courses`
      );
    } catch (err) {
      toast.error(err?.message || "Failed to update saved courses.");
    }
  };

  const handleOpenCourse = (course) => {
    navigate(`/student/my-learning/${course.id}`, {
      state: { course, fromMyLearning: true },
    });
  };

  const applySummaryToEntries = (targetCourseId, summary) => {
    if (!targetCourseId || !summary) return;
    setLearningEntries((prev) =>
      prev.map((entry) =>
        entry.course.id === targetCourseId
          ? {
              ...entry,
              course: {
                ...entry.course,
                rating: Number(summary.averageRating) || 0,
                reviewCount: Number(summary.ratingsCount) || 0,
              },
            }
          : entry
      )
    );
  };

  const handleOpenCourseFeedback = async (targetCourse) => {
    if (!targetCourse?.id) return;
    setFeedbackTargetCourse(targetCourse);
    if (user) {
      setCheckingFeedback(true);
      try {
        const myFeedbackList = await fetchMyFeedbackApi();
        const nextMap = {};
        myFeedbackList.forEach((fb) => {
          const cid = String(fb?.course?._id || fb?.course || "");
          if (cid) nextMap[cid] = fb;
        });
        setFeedbackByCourse(nextMap);
      } catch {
        // Keep cached feedback map if refresh fails
      } finally {
        setCheckingFeedback(false);
      }
    }
  };

  const handleFeedbackSubmitted = (result) => {
    const cid = String(
      result?.feedback?.course?._id ||
        result?.feedback?.course ||
        feedbackTargetCourse?.id ||
        ""
    );
    if (cid && result?.feedback) {
      setFeedbackByCourse((prev) => ({
        ...prev,
        [cid]: result.feedback,
      }));
    }
    if (cid && result?.courseRatingSummary) {
      applySummaryToEntries(cid, result.courseRatingSummary);
    }
  };

  const filteredPool = useMemo(
    () =>
      filterAndSortCourses(
        learningEntries,
        { searchQuery, filters },
        (entry) => entry.course
      ),
    [learningEntries, searchQuery, filters]
  );

  const tabCounts = useMemo(
    () => ({
      all: filteredPool.length,
      purchased: filteredPool.filter((item) => item.isPurchased).length,
      watched: filteredPool.filter((item) => item.progress.isWatched).length,
      completed: filteredPool.filter((item) => item.progress.isCompleted)
        .length,
    }),
    [filteredPool]
  );

  const visibleEntries = useMemo(() => {
    return filteredPool.filter((item) => {
      if (filterTab === "purchased") return item.isPurchased;
      if (filterTab === "watched") return item.progress.isWatched;
      if (filterTab === "completed") return item.progress.isCompleted;
      return true;
    });
  }, [filteredPool, filterTab]);

  const isTargetCourseCompleted = useMemo(() => {
    if (!feedbackTargetCourse?.id) return false;
    const match = learningEntries.find(
      (entry) => entry.course?.id === feedbackTargetCourse.id
    );
    return Boolean(
      match?.progress?.isCompleted &&
        Number(match?.progress?.percentage || 0) >= 100
    );
  }, [feedbackTargetCourse, learningEntries]);

  return (
    <UserLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex h-full flex-col">
        <div className="flex flex-1 flex-col overflow-hidden bg-white">
          {/* Fixed Toolbar matching Admin & Courses UI */}
          <div className="shrink-0 flex flex-col gap-2.5 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  My Learning
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Resume your purchased and watched courses and track lessons completed.
                </p>
              </div>

              <Link
                to="/student/courses"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Explore More Courses
              </Link>
            </div>

            {/* Row 2: Search (left) & Dropdown Filters (Subject, Board, Rating, Price) */}
            <CourseFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Search your enrolled or watched courses..."
              searchAriaLabel="Search My Learning courses"
              filters={filters}
              onFiltersChange={setFilters}
            />
          </div>

          {/* Scrollable Cards Area ONLY */}
          <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-4 sm:px-5 sm:pt-3 sm:pb-5">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#f0440a]">
                  / Enrolled Learning /
                </p>
                <h2 className="headfont mt-0.5 text-lg font-bold text-slate-900 sm:text-xl">
                  My Courses ({visibleEntries.length})
                </h2>
              </div>

              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {LEARNING_TABS.map((tab) => {
                  const isActive = filterTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilterTab(tab.id)}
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
                        {tabCounts[tab.id] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {loading && visibleEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#f0440a]" />
                <p className="mt-3 text-xs font-semibold text-slate-600">
                  Loading your courses and progress...
                </p>
              </div>
            ) : visibleEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  No courses in this view yet
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Try adjusting your dropdown filters or explore courses to enroll and watch lessons.
                </p>
                <Link
                  to="/student/courses"
                  className="mt-4 inline-flex items-center justify-center rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
                >
                  Browse Courses
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
                {visibleEntries.map(
                  ({
                    course,
                    isPurchased,
                    isFullCourse,
                    unlockedChapterIds,
                    accessLabel,
                    amountPaid,
                    progress,
                  }) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      isSaved={savedIds.includes(course.id)}
                      onToggleSave={handleToggleSave}
                      onExplore={handleOpenCourse}
                      learningInfo={{
                        isPurchased,
                        isFullCourse,
                        unlockedChapterIds,
                        accessLabel,
                        amountPaid,
                        progress,
                        myFeedback: feedbackByCourse[course.id] || null,
                        onGiveFeedback: handleOpenCourseFeedback,
                      }}
                    />
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <CourseFeedbackModal
        open={Boolean(feedbackTargetCourse)}
        course={feedbackTargetCourse}
        isCompleted={isTargetCourseCompleted}
        existingFeedback={
          feedbackTargetCourse
            ? feedbackByCourse[feedbackTargetCourse.id] || null
            : null
        }
        checkingExisting={checkingFeedback}
        onSyncExisting={(existing) => {
          if (feedbackTargetCourse?.id && existing) {
            setFeedbackByCourse((prev) => ({
              ...prev,
              [feedbackTargetCourse.id]: existing,
            }));
          }
        }}
        onSubmitted={handleFeedbackSubmitted}
        onClose={() => setFeedbackTargetCourse(null)}
      />
    </UserLayout>
  );
};

export default UserMyLearning;
