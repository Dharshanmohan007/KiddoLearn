import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserLayout from "../../components/User/UserLayout";
import WelcomeCard from "../../components/Admin/WelcomeCard";
import StackCards from "../../components/common/StackCards";
import CourseStatus from "../../components/Admin/CourseStatus";
import CourseEnrollmentGraph from "../../components/Instructor/CourseEnrollmentGraph";
import CourseProgressCard from "../../components/User/CourseProgressCard";
import { useAuth } from "../../context/AuthContext";
import {
  buildMyLearningEntries,
  fetchEnrolledCoursesApi,
  fetchMyProgressApi,
  fetchPublishedCoursesApi,
  fetchSavedCoursesApi,
} from "../../services/studentApiService";

const SEGMENT_PATTERNS = ["vstripe", "dstripe", "dstripe-soft"];

const formatStudyHours = (minutes) => {
  const safeMinutes = Math.max(0, Math.round(minutes));
  if (safeMinutes < 60) return `${safeMinutes}m`;
  const hours = safeMinutes / 60;
  return `${hours.toFixed(1).replace(/\.0$/, "")}h`;
};

const buildSubjectSegments = (entries) => {
  const sourceCourses = entries.map((entry) => entry.course).filter(Boolean);
  if (sourceCourses.length === 0) return [];
  const counts = new Map();

  sourceCourses.forEach((course) => {
    const label =
      course?.subject ||
      course?.specialization ||
      course?.category ||
      "General";
    counts.set(label, (counts.get(label) || 0) + 1);
  });

  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const total = sorted.reduce((sum, [, count]) => sum + count, 0) || 1;
  let assignedWidth = 0;

  return sorted.map(([label, count], index) => {
    const isLast = index === sorted.length - 1;
    const widthPct = isLast
      ? Math.max(10, 100 - assignedWidth)
      : Math.max(15, Math.round((count / total) * 100));
    assignedWidth += widthPct;

    return {
      id: label.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      label,
      widthPct,
      patternPrefix: SEGMENT_PATTERNS[index % SEGMENT_PATTERNS.length],
    };
  });
};

const buildCourseProgressItems = (purchasedEntries) =>
  purchasedEntries.map((entry) => ({
    id: entry.course.id,
    fullTitle: entry.course.title,
    completed: entry.progress?.watchedCount || 0,
    total: entry.progress?.totalCount || 0,
    pct: entry.progress?.percentage || 0,
  }));

export const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [myLearningEntries, setMyLearningEntries] = useState([]);
  const [savedCourseIds, setSavedCourseIds] = useState([]);
  const [allCatalogCourses, setAllCatalogCourses] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchMyProgressApi(user),
      fetchEnrolledCoursesApi(user),
      fetchSavedCoursesApi(user),
      fetchPublishedCoursesApi(user),
    ]).then(([progressRes, enrolledRes, savedRes, catalogRes]) => {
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
      const publishedCourses =
        catalogRes.status === "fulfilled" && Array.isArray(catalogRes.value)
          ? catalogRes.value
          : [];

      const visibleProgressItems =
        enrolledRes.status === "fulfilled"
          ? progressItems.filter((item) =>
              enrolledCourses.some((c) => c.id === String(item.courseId))
            )
          : progressItems;

      setMyLearningEntries(
        buildMyLearningEntries({
          progressItems: visibleProgressItems,
          enrolledCourses,
          user,
        })
      );
      setSavedCourseIds(savedCourses.map((c) => c.id));

      const enrolledIdsSet = new Set(enrolledCourses.map((c) => c.id));
      const publishedIdsSet = new Set(publishedCourses.map((c) => c.id));
      const mergedCatalog = [
        ...publishedCourses.map((c) =>
          enrolledIdsSet.has(c.id) ? { ...c, isEnrolled: true } : c
        ),
        ...enrolledCourses.filter((c) => !publishedIdsSet.has(c.id)),
      ];
      setAllCatalogCourses(mergedCatalog);
    });

    return () => {
      active = false;
    };
  }, [user]);

  const filteredActivityCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allCatalogCourses;

    const matches = allCatalogCourses.filter((course) =>
      [
        course.title,
        course.subject,
        course.specialization,
        course.board,
        course.eduCategory,
        course.level,
        course.eduLevel,
        typeof course.instructor === "string"
          ? course.instructor
          : course.instructor?.name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );

    return matches.length > 0 ? matches : allCatalogCourses;
  }, [allCatalogCourses, searchQuery]);

  const dashboardMetrics = useMemo(() => {
    const purchasedEntries = myLearningEntries.filter((entry) => entry.isPurchased);
    const enrolledIds = new Set(purchasedEntries.map((entry) => String(entry.course.id)));

    const savedOnlyCount = savedCourseIds.filter((id) => !enrolledIds.has(String(id))).length;
    const catalogOnlyCount = Math.max(
      0,
      allCatalogCourses.length - enrolledIds.size - savedOnlyCount
    );

    const watchedLessonsCount = myLearningEntries.reduce(
      (sum, entry) => sum + (entry.progress?.watchedCount || 0),
      0,
    );
    const totalLessonsCount = myLearningEntries.reduce(
      (sum, entry) => sum + (entry.progress?.totalCount || 0),
      0,
    );

    const completionPct =
      totalLessonsCount > 0 ? Math.round((watchedLessonsCount / totalLessonsCount) * 100) : 0;

    const totalStudyMinutes = myLearningEntries.reduce((sum, entry) => {
      const courseMinutes = entry.course?.totalDuration
        ? Number(entry.course.totalDuration) / 60
        : 0;
      const pct = entry.progress?.percentage || 0;
      return sum + (courseMinutes * pct) / 100;
    }, 0);

    return {
      enrolledCount: enrolledIds.size,
      savedOnlyCount,
      catalogOnlyCount,
      watchedLessonsCount,
      completionPct,
      totalStudyMinutes,
      purchasedEntries,
      segments: buildSubjectSegments(myLearningEntries),
    };
  }, [myLearningEntries, savedCourseIds, allCatalogCourses.length]);

  const courseProgress = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const baseEntries = dashboardMetrics.purchasedEntries;
    const filteredEntries = query
      ? baseEntries.filter((entry) =>
          [
            entry.course.title,
            entry.course.subject,
            entry.course.board,
            entry.course.level,
            entry.course.instructor,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query)),
        )
      : baseEntries;

    const targetEntries = filteredEntries.length > 0 ? filteredEntries : baseEntries;
    const items = buildCourseProgressItems(targetEntries);
    const completedLessons = items.reduce((sum, item) => sum + item.completed, 0);
    const totalLessons = items.reduce((sum, item) => sum + item.total, 0);
    const overallPct =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      items,
      completedLessons,
      totalLessons,
      overallPct,
    };
  }, [dashboardMetrics.purchasedEntries, searchQuery]);

  const handleOpenMyLearning = () => navigate("/student/my-learning");
  const handleCourseClick = (item) => {
    if (item?.id) {
      navigate(`/student/my-learning/${item.id}`);
    }
  };

  return (
    <UserLayout searchQuery={searchQuery} onSearchChange={setSearchQuery} unboxedMain>
      <div className="grid w-full grid-cols-1 gap-3 lg:h-full lg:grid-cols-12 lg:grid-rows-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Row 1: Welcome + Metrics Stack + Course Progress Status */}
        <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm transition-colors lg:col-span-3 lg:min-h-0">
          <WelcomeCard fallbackName="Learner" />
        </section>

        <section className="h-full min-h-[200px] lg:col-span-5 lg:min-h-0">
          <StackCards
            onTotalProfitClick={handleOpenMyLearning}
            onConversionRateClick={handleOpenMyLearning}
            labels={{
              topLeft: "Enrolled Courses",
              topRight: "Completion Rate",
              bottomLeft: "Lessons Watched",
              bottomRight: "Average Study Hours",
            }}
            values={{
              topLeft: String(dashboardMetrics.enrolledCount),
              topRight: `${dashboardMetrics.completionPct}%`,
              bottomLeft: String(dashboardMetrics.watchedLessonsCount),
              bottomRight: formatStudyHours(dashboardMetrics.totalStudyMinutes),
            }}
            segments={dashboardMetrics.segments}
            conversionFilledCount={Math.max(
              1,
              Math.min(10, Math.round(dashboardMetrics.completionPct / 10) || 2),
            )}
            barFillCount={Math.max(
              2,
              Math.min(10, dashboardMetrics.watchedLessonsCount || 4),
            )}
            activeDotCount={Math.max(
              2,
              Math.min(10, dashboardMetrics.enrolledCount * 2),
            )}
          />
        </section>

        <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-4 lg:min-h-0">
          <CourseStatus
            counts={{
              approved: dashboardMetrics.enrolledCount,
              pending: dashboardMetrics.savedOnlyCount,
              rejected: dashboardMetrics.catalogOnlyCount,
            }}
            viewAllTo="/student/my-learning"
            labels={{
              approved: "Enrolled",
              pending: "Saved",
              rejected: "Catalog",
            }}
          />
        </section>

        {/* Row 2: Course Study Activity + Course Progress */}
        <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
          <CourseEnrollmentGraph
            courses={filteredActivityCourses}
            title="Study Activity"
            subtitlePrefix="Learning minutes per course by"
            metricUnit="mins"
            metricDivisor={40}
          />
        </section>

        <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
          <CourseProgressCard
            items={courseProgress.items}
            completedLessons={courseProgress.completedLessons}
            totalLessons={courseProgress.totalLessons}
            overallPct={courseProgress.overallPct}
            viewDetailsTo="/student/my-learning"
            onCourseClick={handleCourseClick}
          />
        </section>
      </div>
    </UserLayout>
  );
};

export default UserDashboard;
