import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, Loader2, Sparkles } from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import CourseCard from "../../components/User/CourseCard";
import CourseFilterBar from "../../components/User/CourseFilterBar";
import { useAuth } from "../../context/AuthContext";
import {
  fetchEnrolledCoursesApi,
  fetchPublishedCoursesApi,
  fetchRecommendedCoursesApi,
  fetchSavedCoursesApi,
  toggleSaveCourseApi,
} from "../../services/studentApiService";
import {
  DEFAULT_COURSE_FILTERS,
  filterAndSortCourses,
  hasActiveCourseFilters,
} from "../../utils/courseFilters";

export const UserCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [filters, setFilters] = useState(DEFAULT_COURSE_FILTERS);
  const [savedIds, setSavedIds] = useState([]);
  const [apiCourses, setApiCourses] = useState([]);
  const [apiEnrolledCourses, setApiEnrolledCourses] = useState([]);
  const [apiRecommendedCourses, setApiRecommendedCourses] = useState([]);
  const [apiSavedCourses, setApiSavedCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchPublishedCoursesApi(user),
      fetchEnrolledCoursesApi(user),
      fetchRecommendedCoursesApi(user),
      fetchSavedCoursesApi(user),
    ])
      .then(([catalogRes, enrolledRes, recommendedRes, savedRes]) => {
        if (!active) return;

        const catalogList =
          catalogRes.status === "fulfilled" && Array.isArray(catalogRes.value)
            ? catalogRes.value
            : [];
        const enrolledList =
          enrolledRes.status === "fulfilled" && Array.isArray(enrolledRes.value)
            ? enrolledRes.value
            : [];
        const recommendedList =
          recommendedRes.status === "fulfilled" && Array.isArray(recommendedRes.value)
            ? recommendedRes.value
            : [];
        const savedList =
          savedRes.status === "fulfilled" && Array.isArray(savedRes.value)
            ? savedRes.value
            : [];

        setApiCourses(catalogList);
        setApiEnrolledCourses(enrolledList);
        setApiRecommendedCourses(recommendedList);
        setApiSavedCourses(savedList);

        const remoteSavedIds = new Set([
          ...catalogList.filter((c) => c.isSaved).map((c) => c.id),
          ...savedList.map((c) => c.id),
        ]);
        setSavedIds(Array.from(remoteSavedIds));
      })
      .finally(() => {
        if (active) setLoadingCourses(false);
      });
    return () => {
      active = false;
    };
  }, [user, reloadNonce]);

  const showSavedOnly = searchParams.get("saved") === "true";
  const firstName = user?.profile?.firstName || "Learner";
  const gradeLabel = String(
    user?.profile?.grade || user?.profile?.gradeLevel || user?.grade || ""
  ).trim();

  const handleToggleSave = async (course) => {
    const wasSaved = savedIds.includes(course.id);
    try {
      await toggleSaveCourseApi(course.id, !wasSaved);
      setSavedIds((prev) =>
        wasSaved ? prev.filter((id) => id !== course.id) : [...prev, course.id]
      );
      setApiSavedCourses((prev) =>
        wasSaved
          ? prev.filter((c) => c.id !== course.id)
          : prev.some((c) => c.id === course.id)
            ? prev
            : [{ ...course, isSaved: true }, ...prev]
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

  const handleExploreCourse = (course) => {
    navigate(`/student/courses/${course.id}`, {
      state: { course, fromSaved: showSavedOnly },
    });
  };

  const backendCourses = useMemo(() => {
    const enrolledMap = new Map(apiEnrolledCourses.map((c) => [c.id, c]));
    const enrichedCatalog = apiCourses.map((c) => {
      const match = enrolledMap.get(c.id);
      return match
        ? { ...c, isEnrolled: true, enrollment: match.enrollment || c.enrollment }
        : c;
    });
    const catalogIds = new Set(enrichedCatalog.map((c) => c.id));
    return [
      ...enrichedCatalog,
      ...apiEnrolledCourses.filter((c) => !catalogIds.has(c.id)),
    ];
  }, [apiCourses, apiEnrolledCourses]);

  const baseCoursesPool = useMemo(() => {
    if (showSavedOnly) return apiSavedCourses;
    return backendCourses;
  }, [showSavedOnly, apiSavedCourses, backendCourses]);

  const filteredCourses = useMemo(
    () =>
      filterAndSortCourses(baseCoursesPool, {
        searchQuery,
        filters,
      }),
    [baseCoursesPool, searchQuery, filters]
  );

  const hasCustomQuery =
    showSavedOnly ||
    hasActiveCourseFilters(filters) ||
    searchQuery.trim().length > 0;

  const { suggested: suggestedCourses, related: relatedCourses } = useMemo(() => {
    const suggested = filterAndSortCourses(apiRecommendedCourses, {
      searchQuery,
      filters,
    });
    const suggestedIds = new Set(suggested.map((c) => c.id));
    const related = filteredCourses.filter((c) => !suggestedIds.has(c.id));
    return { suggested, related };
  }, [apiRecommendedCourses, filteredCourses, searchQuery, filters]);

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

            {/* Row 2: Search (left) & Dropdown Filters (Subject, Board, Rating, Price) */}
            <CourseFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filters={filters}
              onFiltersChange={setFilters}
            />
          </div>

          {/* Scrollable Cards Area ONLY */}
          <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-4 sm:px-5 sm:pt-3 sm:pb-5">
            {loadingCourses && filteredCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#f0440a]" />
                <p className="mt-3 text-xs font-semibold text-slate-600">
                  {showSavedOnly
                    ? "Loading saved courses..."
                    : "Loading courses..."}
                </p>
              </div>
            ) : !hasCustomQuery && suggestedCourses.length === 0 && relatedCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  No courses available yet
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Published and approved courses will appear here once available.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLoadingCourses(true);
                    setReloadNonce((n) => n + 1);
                  }}
                  className="mt-4 cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Refresh
                </button>
              </div>
            ) : (hasCustomQuery ? filteredCourses.length === 0 : false) ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  {showSavedOnly ? "No saved courses yet" : "No courses found"}
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  {showSavedOnly
                    ? "Click the bookmark icon on any course card to save it here."
                    : "Try adjusting your subject, board, rating, or search filter."}
                </p>
              </div>
            ) : hasCustomQuery ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                    {showSavedOnly ? "Saved Courses" : "Filtered Courses"}
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    {filteredCourses.length} course
                    {filteredCourses.length === 1 ? "" : "s"}
                  </span>
                </div>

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
              </div>
            ) : (
              <div className="space-y-6">
                {/* Row 1: Suggested Courses from GET /courses?recommended=true */}
                {suggestedCourses.length > 0 && (
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                          Suggested Courses
                        </h2>
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-[#f0440a]">
                          <Sparkles className="h-3 w-3" />
                          {gradeLabel ? `For ${gradeLabel}` : "Recommended"}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-slate-400">
                        Tailored to your profile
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
                )}

                {/* Remaining Catalog Courses */}
                {relatedCourses.length > 0 && (
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                        {suggestedCourses.length > 0
                          ? "All Courses"
                          : "Available Courses"}
                      </h2>
                      <span className="text-xs font-semibold text-slate-500">
                        {relatedCourses.length} course
                        {relatedCourses.length === 1 ? "" : "s"}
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
