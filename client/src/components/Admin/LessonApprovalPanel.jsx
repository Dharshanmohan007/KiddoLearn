import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowUpRight,
  Clock,
  LayoutGrid,
  RefreshCw,
  Search,
  Table2,
  Users,
} from "lucide-react";
import { normalizeCourse } from "../../utils/courseNormalizer";
import StarRating from "../common/StarRating";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const CUTOUT_FILLET = {
  background:
    "radial-gradient(circle 18px at 0 0, transparent 17.5px, var(--app-surface, #ffffff) 18px)",
};

export const LessonApprovalPanel = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches
      ? "table"
      : "grid"
  );

  const loadCourses = async () => {
    const token = localStorage.getItem("kiddo_key");
    const res = await fetch(`${API_URL}/courses/admin`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load courses");
    return (data.data || []).map(normalizeCourse).filter(Boolean);
  };

  useEffect(() => {
    let active = true;
    loadCourses()
      .then((normalized) => {
        if (active) setCourses(normalized);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to fetch courses");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setViewMode(e.matches ? "table" : "grid");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const normalized = await loadCourses();
      setCourses(normalized);
    } catch (err) {
      toast.error(err.message || "Failed to fetch courses");
    } finally {
      setRefreshing(false);
    }
  };

  const openCourseLessons = (course) => {
    navigate(`/admin/lesson-approval/${course.id}`, {
      state: { course },
    });
  };

  const filteredCourses = courses.filter((c) => {
    if ((Number(c.uploadedVideosCount) || 0) <= 0) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return c.title.toLowerCase().includes(q);
  });

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col overflow-hidden bg-white">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6">
          {/* Row 1: Title & Refresh */}
          <div className="flex flex-wrap items-start justify-between gap-4 sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="headfont text-lg font-bold tracking-tight text-slate-900">
                  Lesson Approval
                </h2>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  title="Refresh courses list"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Select a course to preview lesson videos and approve or reject
                them.
              </p>
            </div>
          </div>

          {/* Row 2: Course Name Search (left) & Grid/Table Toggle (right) */}
          <div className="flex w-full flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="relative min-w-0 flex-1 md:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by course name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              {/* Grid / Table Toggle */}
              <div
                className="hidden items-center rounded-lg bg-slate-100 p-1 lg:flex"
                role="group"
                aria-label="View mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Grid view"
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-all ${
                    viewMode === "grid"
                      ? "bg-white text-[#f0440a] shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  title="Table view"
                  aria-label="Table view"
                  aria-pressed={viewMode === "table"}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-all ${
                    viewMode === "table"
                      ? "bg-white text-[#f0440a] shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content: Grid or Table */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
              <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
              Loading courses...
            </div>
          ) : viewMode === "grid" ? (
            filteredCourses.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No courses match your search.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
                {filteredCourses.map((course) => {
                  const totalLessons = Number(course.uploadedVideosCount) || 0;
                  const approvedLessons = Number(course.approvedVideosCount) || 0;
                  const allApproved =
                    totalLessons > 0 && approvedLessons === totalLessons;

                  return (
                    <article
                      key={course.id}
                      onClick={() => openCourseLessons(course)}
                      className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl bg-slate-50 px-4 pt-3 pb-1 transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      <div>
                        {/* Thumbnail */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                          <img
                            src={course.image}
                            alt={course.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#0a0605] shadow-xs">
                            {course.grade}
                          </span>
                          <span
                            className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
                              allApproved
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {approvedLessons}/{totalLessons} Approved
                          </span>
                          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#0a0605]/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                            <Clock className="h-3 w-3 text-[#ffffff]" />
                            {course.duration || "21h"}
                          </span>
                        </div>

                        {/* Rating & Enrollments row */}
                        <div className="mt-3 flex items-center justify-between gap-1.5 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900">
                              {course.rating}
                            </span>
                            <StarRating
                              rating={course.rating}
                              sizeClass="h-3 w-3"
                            />
                            <span className="text-xs text-slate-400">
                              ({course.reviews})
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600">
                            <Users className="h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                            <span>{course.enrollments} enrolled</span>
                          </div>
                        </div>

                        {/* Title, Category & Instructor */}
                        <h3 className="mt-1 truncate text-base font-semibold leading-snug text-slate-900">
                          {course.title}
                        </h3>
                        <p className="mt-1 truncate text-xs leading-relaxed text-slate-500">
                          {course.eduCategory || course.specialization || "General"}
                        </p>
                        <p className="mt-2 text-xs font-medium text-slate-600">
                          By {course.instructor}
                        </p>
                      </div>

                      {/* Bottom row: Lesson Count */}
                      <div className="mt-2 flex items-end justify-between gap-2 pr-20">
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                            Lesson Count
                          </p>
                          <span className="text-lg font-bold text-slate-900">
                            {approvedLessons}/{totalLessons}
                          </span>
                        </div>
                      </div>

                      {/* Outer card bottom-right concave curved cutout */}
                      <div className="absolute bottom-0 right-0 z-10 flex h-[70px] w-[70px] items-center justify-center rounded-tl-[34px] bg-white pl-1.5">
                        <span
                          aria-hidden="true"
                          style={CUTOUT_FILLET}
                          className="pointer-events-none absolute bottom-full right-0 h-[18px] w-[18px]"
                        />
                        <span
                          aria-hidden="true"
                          style={CUTOUT_FILLET}
                          className="pointer-events-none absolute bottom-0 right-full h-[18px] w-[18px]"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCourseLessons(course);
                          }}
                          title="Review course lessons"
                          aria-label={`Review lessons for ${course.title}`}
                          className="group/badge relative mt-1 flex h-[60px] w-[60px] shrink-0 cursor-pointer items-center justify-center rounded-full"
                        >
                          <svg
                            viewBox="0 0 100 100"
                            className="h-full w-full animate-[spin_14s_linear_infinite] text-slate-700/70 transition-colors group-hover/badge:text-[#f0440a]"
                            aria-hidden="true"
                          >
                            <defs>
                              <path
                                id={`admin-lesson-circle-${course.id}`}
                                d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                              />
                            </defs>
                            <circle
                              cx="50"
                              cy="50"
                              r="46"
                              fill="none"
                              stroke="currentColor"
                              strokeOpacity="0.18"
                              strokeWidth="1"
                            />
                            <text className="fill-current text-[9.5px] font-semibold uppercase tracking-[0.2em]">
                              <textPath
                                href={`#admin-lesson-circle-${course.id}`}
                                startOffset="0%"
                              >
                                • VIEW LESSONS • APPROVE
                              </textPath>
                            </text>
                          </svg>

                          <span className="absolute grid h-8 w-8 place-items-center rounded-full bg-[#f0440a] text-white shadow-[0_6px_16px_rgba(240,68,10,0.4)] transition-transform duration-300 group-hover/badge:scale-110 group-hover/badge:bg-slate-900">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="whitespace-nowrap border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-4 py-3.5">Instructor</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Lesson Count</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-slate-500"
                    >
                      No courses match your search.
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course) => {
                    const totalLessons = Number(course.uploadedVideosCount) || 0;
                    const approvedLessons =
                      Number(course.approvedVideosCount) || 0;
                    const allApproved =
                      totalLessons > 0 && approvedLessons === totalLessons;

                    return (
                      <tr
                        key={course.id}
                        onClick={() => openCourseLessons(course)}
                        className="cursor-pointer transition-colors"
                      >
                        {/* 1. Course Image & Name */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={course.image}
                              alt={course.title}
                              className="h-11 w-16 shrink-0 rounded-xl object-cover shadow-xs"
                            />
                            <div className="min-w-0">
                              <p className="line-clamp-1 font-semibold text-slate-900">
                                {course.title}
                              </p>
                              <p className="text-[11px] font-medium text-slate-400">
                                {course.grade} • {course.enrollments} enrolled
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* 2. Instructor Detail */}
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-700">
                            {course.instructor}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {course.instructorEmail}
                          </p>
                        </td>

                        {/* 3. Course Category */}
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-700">
                            {course.eduCategory || course.specialization || "—"}
                          </p>
                        </td>

                        {/* 4. Lesson Count (approved/total, e.g. 3/12) */}
                        <td className="px-4 py-4">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                allApproved
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {approvedLessons}/{totalLessons}
                            </span>
                            <span className="text-xs text-slate-400">
                              approved
                            </span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openCourseLessons(course);
                            }}
                            title="Review course lessons"
                            aria-label={`Review lessons for ${course.title}`}
                            className="inline-flex cursor-pointer items-center justify-center rounded-2xl bg-indigo-50 p-2 text-[#f0440a] transition-colors hover:bg-indigo-100 hover:text-[#f0440a]"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonApprovalPanel;
