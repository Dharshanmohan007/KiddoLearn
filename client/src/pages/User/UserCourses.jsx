import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, Search, Sparkles } from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import CourseCard from "../../components/User/CourseCard";
import { useAuth } from "../../context/AuthContext";
import { COURSES } from "../../data/coursesData";
import {
  getSavedCourseIds,
  getStudentOnboardingInfo,
  partitionSuggestedAndRelated,
  toggleSavedCourseId,
} from "../../services/learningService";

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "Mathematics", label: "Maths" },
  { id: "Science", label: "Science" },
  { id: "English", label: "English" },
  { id: "Coding & Logic", label: "Coding & Logic" },
];

export const UserCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [savedIds, setSavedIds] = useState(getSavedCourseIds);

  const showSavedOnly = searchParams.get("saved") === "true";
  const firstName = user?.profile?.firstName || "Learner";

  const onboardingInfo = useMemo(
    () => getStudentOnboardingInfo(user),
    [user]
  );

  const handleToggleSave = (course) => {
    const { next, isSaved } = toggleSavedCourseId(course.id);
    setSavedIds(next);
    toast.success(
      isSaved
        ? `Saved "${course.title}"`
        : `Removed "${course.title}" from saved courses`
    );
  };

  const handleExploreCourse = (course) => {
    navigate(`/student/courses/${course.id}`, {
      state: { course, fromSaved: showSavedOnly },
    });
  };

  // Pool after saved & search filters (used for accurate filter tab counts)
  const searchFilteredPool = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      if (showSavedOnly && !savedIds.includes(course.id)) {
        return false;
      }
      if (!query) return true;
      return (
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.gradeLabel.toLowerCase().includes(query) ||
        course.category?.toLowerCase().includes(query) ||
        course.instructor?.name.toLowerCase().includes(query) ||
        course.instructor?.designation.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, showSavedOnly, savedIds]);

  const categoryCounts = useMemo(() => {
    const counts = { all: searchFilteredPool.length };
    FILTER_TABS.forEach((tab) => {
      if (tab.id !== "all") {
        counts[tab.id] = searchFilteredPool.filter(
          (course) => course.category === tab.id
        ).length;
      }
    });
    return counts;
  }, [searchFilteredPool]);

  const filteredCourses = useMemo(() => {
    if (categoryFilter === "all") return searchFilteredPool;
    return searchFilteredPool.filter(
      (course) => course.category === categoryFilter
    );
  }, [searchFilteredPool, categoryFilter]);

  const { suggested: suggestedCourses, related: relatedCourses } = useMemo(
    () => partitionSuggestedAndRelated(filteredCourses, onboardingInfo, 4),
    [filteredCourses, onboardingInfo]
  );

  return (
    <UserLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex h-full flex-col">
        <div className="flex flex-1 flex-col overflow-hidden bg-white">
          {/* Fixed Header + Search & Filters Toolbar (compact spacing, does not scroll) */}
          <div className="shrink-0 flex flex-col gap-2.5 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
            {/* Row 1: Greeting Title & Subtitle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {showSavedOnly
                    ? "Saved Courses"
                    : `Good Morning, ${firstName}! 👋`}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  {showSavedOnly
                    ? "Your bookmarked courses ready to explore anytime."
                    : "Explore courses designed to help you learn faster and master every topic."}
                </p>
              </div>

              {showSavedOnly && (
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Show All Courses
                </button>
              )}
            </div>

            {/* Row 2: Search (left) & Category Filter Tabs (right) */}
            <div className="flex w-full flex-col justify-between gap-2.5 md:flex-row md:items-center">
              {/* Search Bar */}
              <div className="relative min-w-0 flex-1 md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Search courses, standard, or mentor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Filter courses"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
                />
              </div>

              {/* Filter Tabs */}
              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {FILTER_TABS.map((tab) => {
                  const isActive = categoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategoryFilter(tab.id)}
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
                        {categoryCounts[tab.id] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Scrollable Cards Area ONLY */}
          <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-4 sm:px-5 sm:pt-3 sm:pb-5">
            {filteredCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  No courses found
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  {showSavedOnly
                    ? "Click the save icon on any course card to bookmark it here."
                    : "Try searching with a different keyword, grade level, or filter."}
                </p>
              </div>
            ) : showSavedOnly ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    isSaved={savedIds.includes(course.id)}
                    onToggleSave={handleToggleSave}
                    onExplore={handleExploreCourse}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Row 1: Suggested Courses (from user onboarding class) */}
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                        Suggested Courses
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-[#f0440a]">
                        <Sparkles className="h-3 w-3" />
                        {onboardingInfo.gradeLabel
                          ? `For ${onboardingInfo.gradeLabel}`
                          : "Recommended"}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-400">
                      Tailored to your class profile
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
                    {suggestedCourses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        isSaved={savedIds.includes(course.id)}
                        onToggleSave={handleToggleSave}
                        onExplore={handleExploreCourse}
                      />
                    ))}
                  </div>
                </div>

                {/* Next Rows: Related Courses */}
                {relatedCourses.length > 0 && (
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                        Related Courses
                      </h2>
                      <span className="text-xs font-semibold text-slate-500">
                        {relatedCourses.length} courses
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
                      {relatedCourses.map((course) => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          isSaved={savedIds.includes(course.id)}
                          onToggleSave={handleToggleSave}
                          onExplore={handleExploreCourse}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

export default UserCourses;
