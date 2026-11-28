import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, Search } from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import CourseCard from "../../components/User/CourseCard";
import {
  getMyLearningCourses,
  getSavedCourseIds,
  toggleSavedCourseId,
} from "../../services/learningService";

const LEARNING_TABS = [
  { id: "all", label: "All" },
  { id: "purchased", label: "Purchased" },
  { id: "watched", label: "Watched" },
  { id: "completed", label: "Completed" },
];

export const UserMyLearning = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("all");
  const [savedIds, setSavedIds] = useState(getSavedCourseIds);

  const learningEntries = useMemo(() => getMyLearningCourses(), []);

  const handleToggleSave = (course) => {
    const { next, isSaved } = toggleSavedCourseId(course.id);
    setSavedIds(next);
    toast.success(
      isSaved
        ? `Saved "${course.title}"`
        : `Removed "${course.title}" from saved courses`
    );
  };

  const handleOpenCourse = (course) => {
    navigate(`/student/my-learning/${course.id}`, {
      state: { course, fromMyLearning: true },
    });
  };

  const searchFilteredPool = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return learningEntries;
    return learningEntries.filter(({ course }) => {
      return (
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.gradeLabel.toLowerCase().includes(query) ||
        course.category?.toLowerCase().includes(query) ||
        course.instructor?.name.toLowerCase().includes(query)
      );
    });
  }, [learningEntries, searchQuery]);

  const tabCounts = useMemo(
    () => ({
      all: searchFilteredPool.length,
      purchased: searchFilteredPool.filter((item) => item.isPurchased).length,
      watched: searchFilteredPool.filter((item) => item.progress.isWatched)
        .length,
      completed: searchFilteredPool.filter((item) => item.progress.isCompleted)
        .length,
    }),
    [searchFilteredPool]
  );

  const visibleEntries = useMemo(() => {
    return searchFilteredPool.filter((item) => {
      if (filterTab === "purchased") return item.isPurchased;
      if (filterTab === "watched") return item.progress.isWatched;
      if (filterTab === "completed") return item.progress.isCompleted;
      return true;
    });
  }, [searchFilteredPool, filterTab]);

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

            {/* Row 2: Search (left) & Learning Status Tabs (right) */}
            <div className="flex w-full flex-col justify-between gap-2.5 md:flex-row md:items-center">
              <div className="relative min-w-0 flex-1 md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Search your enrolled or watched courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search My Learning courses"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
                />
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
          </div>

          {/* Scrollable Cards Area ONLY */}
          <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-4 sm:px-5 sm:pt-3 sm:pb-5">
            {visibleEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  No courses in this view yet
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Explore courses to enroll or start watching lessons to track your progress here.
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
                {visibleEntries.map(({ course, isPurchased, progress }) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    isSaved={savedIds.includes(course.id)}
                    onToggleSave={handleToggleSave}
                    onExplore={handleOpenCourse}
                    learningInfo={{ isPurchased, progress }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

export default UserMyLearning;
