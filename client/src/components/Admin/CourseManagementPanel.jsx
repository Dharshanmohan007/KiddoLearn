import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowUpRight,
  Check,
  Clock,
  LayoutGrid,
  RefreshCw,
  Search,
  Star,
  Table2,
  Users,
  X,
} from "lucide-react";
import { normalizeCourse } from "../../utils/courseNormalizer";
import { updateInstructorCourseApi } from "../../services/instructorApiService";
import { buildCourseResourcesWithModeration } from "../../utils/lessonModerationHelpers";
import RejectCourseModal from "./RejectCourseModal";
import StarRating from "../common/StarRating";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const CUTOUT_FILLET = {
  background:
    "radial-gradient(circle 18px at 0 0, transparent 17.5px, var(--app-surface, #ffffff) 18px)",
};

export const SAMPLE_COURSES = [
  {
    id: "c1",
    grade: "Std 1 – 5",
    rating: "4.8",
    reviews: "12,420",
    title: "Foundational Maths & Mental Arithmetic",
    description:
      "Build strong number sense, fractions, and geometry through interactive visual puzzles and guided practice.",
    instructor: "Priya Nair",
    instructorEmail: "priya.nair@learnix.edu",
    price: "₹499",
    duration: "21h",
    enrollments: 640,
    createdAt: "2026-11-22T10:15:00Z",
    status: "approved",
    eduCategory: "CBSE",
    specialization: "Maths",
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c2",
    grade: "Std 6 – 8",
    rating: "4.7",
    reviews: "8,910",
    title: "Science Explorers: Physics & Living World",
    description:
      "Clear concept breakdowns, animated experiments, and chapter-end quizzes aligned to school syllabi.",
    instructor: "Rohan Kulkarni",
    instructorEmail: "rohan.k@learnix.edu",
    price: "₹699",
    duration: "16h",
    enrollments: 420,
    createdAt: "2026-11-24T14:30:00Z",
    status: "pending",
    eduCategory: "ICSE",

    image:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c3",
    grade: "Std 9 – 10",
    rating: "4.9",
    reviews: "15,724",
    title: "Board Exam Mastery: Algebra & Trigonometry",
    description:
      "Step-by-step problem solving, timed mock tests, and live doubt sessions for high-scoring board prep.",
    instructor: "Meera Deshmukh",
    instructorEmail: "meera.d@learnix.edu",
    price: "₹899",
    duration: "28h",
    enrollments: 890,
    createdAt: "2026-11-20T09:00:00Z",
    status: "approved",
    eduCategory: "State Board",

    image:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c4",
    grade: "Std 11 – 12",
    rating: "4.8",
    reviews: "6,340",
    title: "Senior Secondary Physics & Calculus",
    description:
      "Deep conceptual clarity with visual derivations, solved numericals, and mentor-guided weekly tests.",
    instructor: "Kabir Verma",
    instructorEmail: "kabir.verma@learnix.edu",
    price: "₹1,199",
    duration: "34h",
    enrollments: 315,
    createdAt: "2026-11-25T16:45:00Z",
    status: "pending",
    eduCategory: "CBSE",

    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c5",
    grade: "Std 4 – 10",
    rating: "4.9",
    reviews: "9,510",
    title: "English Grammar, Reading & Writing Studio",
    description:
      "Master comprehension, essay writing, and confident communication with structured weekly feedback.",
    instructor: "Ananya Iyer",
    instructorEmail: "ananya.iyer@learnix.edu",
    price: "₹599",
    duration: "18h",
    enrollments: 510,
    createdAt: "2026-11-18T11:20:00Z",
    status: "approved",
    eduCategory: "ICSE",

    image:
      "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c6",
    grade: "Std 6 – 12",
    rating: "4.8",
    reviews: "7,180",
    title: "Young Coders: Logic, Web & Python",
    description:
      "Hands-on coding projects designed for school students to learn programming fundamentals from scratch.",
    instructor: "Dharshan P M",
    instructorEmail: "dharshan.pm@sece.ac.in",
    price: "₹799",
    duration: "24h",
    enrollments: 190,
    createdAt: "2026-11-26T08:10:00Z",
    status: "rejected",
    eduCategory: "State Board",

    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=640&q=75&auto=format&fit=crop",
  },
];

export const CourseManagementPanel = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectLoading, setRejectLoading] = useState(false);
  const [filter, setFilter] = useState("all"); // 'all' | 'pending' | 'approved' | 'rejected'
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches
      ? "table"
      : "grid",
  );

  const fetchCourses = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/courses/admin`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load courses");
      const normalized = (data.data || []).map(normalizeCourse).filter(Boolean);
      setCourses(normalized);
    } catch (err) {
      toast.error(err.message || "Failed to fetch courses");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setViewMode(e.matches ? "table" : "grid");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleRefresh = () => {
    fetchCourses(true);
  };

  const submitStatusChange = async (id, nextStatus, reason = "") => {
    const action = nextStatus === "approved" ? "approve" : "reject";
    setActionLoadingId(id);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/courses/${id}/${action}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body:
          nextStatus === "rejected" ? JSON.stringify({ reason }) : undefined,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Failed to ${action} course`);

      const targetCourse = courses.find((c) => c.id === id);
      const hasApprovedLessons = Number(targetCourse?.approvedVideosCount || 0) > 0;
      const desiredPublishStatus =
        nextStatus === "approved" && hasApprovedLessons ? "published" : "draft";

      if (
        (nextStatus === "approved" && !hasApprovedLessons && data?.data?.status !== "draft") ||
        (nextStatus === "rejected" && data?.data?.status === "published")
      ) {
        await updateInstructorCourseApi(id, {
          status: desiredPublishStatus,
          resources: buildCourseResourcesWithModeration(
            targetCourse?.rawResources || targetCourse?.resources || [],
            {
              approvedCount: targetCourse?.approvedVideosCount || 0,
              pendingCount: targetCourse?.pendingVideosCount || 0,
              rejectedCount: targetCourse?.rejectedVideosCount || 0,
            }
          ),
        }).catch(() => {});
      }

      setCourses((prev) =>
        prev.map((course) =>
          course.id === id
            ? {
                ...course,
                status: nextStatus,
                courseStatus: desiredPublishStatus,
                rejectionReason: nextStatus === "rejected" ? reason : "",
              }
            : course,
        ),
      );
      if (nextStatus === "approved") {
        toast.success("Course approved successfully!");
      } else {
        toast.warn("Course marked as rejected.");
      }
      return true;
    } catch (err) {
      toast.error(err.message || "Failed to update course status");
      return false;
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    if (nextStatus === "rejected") {
      const target = courses.find((c) => c.id === id) || { id, title: "" };
      setRejectTarget(target);
      return;
    }
    await submitStatusChange(id, nextStatus);
  };

  const handleConfirmReject = async (reason) => {
    if (!rejectTarget) return;
    setRejectLoading(true);
    const ok = await submitStatusChange(rejectTarget.id, "rejected", reason);
    setRejectLoading(false);
    if (ok) setRejectTarget(null);
  };

  const statusCounts = {
    all: courses.length,
    pending: courses.filter((c) => c.status === "pending").length,
    approved: courses.filter((c) => c.status === "approved").length,
    rejected: courses.filter((c) => c.status === "rejected").length,
  };

  const filteredCourses = courses.filter((c) => {
    const matchesFilter = filter === "all" || c.status === filter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      c.title.toLowerCase().includes(q) ||
      c.instructor.toLowerCase().includes(q) ||
      c.grade.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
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
                <h2 className="text-lg headfont font-bold tracking-tight text-slate-900">
                  Course Management
                </h2>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  title="Refresh courses list"
                  className="inline-flex p-2 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Review submitted courses, curriculum standards, and approval
                status.
              </p>
            </div>
          </div>

          {/* Row 2: Search (left) & Status Filter Tabs + Grid/Table Toggle (right) */}
          <div className="flex w-full flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="relative min-w-0 flex-1 md:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search course, instructor, or standard..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {["all", "pending", "approved", "rejected"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFilter(opt)}
                    className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                      filter === opt
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                        filter === opt
                          ? "bg-indigo-50 text-[#f0440a]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {statusCounts[opt]}
                    </span>
                  </button>
                ))}
              </div>

              {/* Grid / Table Toggle */}
              <div
                className="hidden lg:flex items-center rounded-lg bg-slate-100 p-1"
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

        {/* Content: Grid (Landing Courses Card Style) or Table */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
              <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
              Loading courses...
            </div>
          ) : viewMode === "grid" ? (
            filteredCourses.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No courses match the selected filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
                {filteredCourses.map((course) => {
                  const isPending = course.status === "pending";
                  const isApproved = course.status === "approved";
                  const isRejected = course.status === "rejected";

                  return (
                    <article
                      key={course.id}
                      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-slate-50 px-4 pt-3 pb-1 transition-transform duration-300 hover:-translate-y-0.5"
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
                            className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize shadow-xs ${
                              isPending
                                ? "bg-amber-100 text-amber-800"
                                : isApproved
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-red-100 text-red-800"
                            }`}
                          >
                            {course.status}
                          </span>
                          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#0a0605]/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                            <Clock className="h-3 w-3 text-[#ffffff]" />
                            {course.duration || "21h"}
                          </span>
                        </div>

                        {/* Rating row */}
                        <div className="mt-3 flex items-center justify-between gap-1.5 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900">
                              {course.rating}
                            </span>
                            <StarRating rating={course.rating} sizeClass="h-3 w-3" />
                            <span className="text-slate-400 text-xs">
                              ({course.reviews})
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600">
                            <Users className="h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                            <span>{course.enrollments} enrolled</span>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-slate-900 truncate">
                          {course.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 truncate">
                          {course.description}
                        </p>
                        <p className="mt-2 text-xs font-medium text-slate-600">
                          By {course.instructor}
                        </p>
                        {course.pendingVideosCount > 0 && (
                          <p className="mt-1 text-[11px] font-semibold text-amber-700">
                            {course.pendingVideosCount} pending{" "}
                            {course.pendingVideosCount === 1 ? "lesson" : "lessons"}
                          </p>
                        )}
                      </div>

                      {/* Bottom row: Course Fee + Approve/Reject actions */}
                      <div className="mt-2 flex items-end justify-between gap-2 pr-20">
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                            Course Fee
                          </p>
                          <span className="text-lg font-bold text-slate-900">
                            {course.price}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 hidden">
                          {(!isApproved || isRejected) && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(course.id, "approved")
                              }
                              title="Approve course"
                              aria-label={`Approve ${course.title}`}
                              className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 transition-colors hover:bg-emerald-500/25"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          )}
                          {(!isRejected || isApproved) && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(course.id, "rejected")
                              }
                              title="Reject course"
                              aria-label={`Reject ${course.title}`}
                              className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl bg-red-500/15 text-red-700 transition-colors hover:bg-red-500/25"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Outer card bottom-right concave curved cutout matching Landing Courses */}
                      <div className="absolute bottom-0 right-0 z-10 flex h-[70px] w-[70px] items-center justify-center rounded-tl-[34px] bg-white pl-1.5 ">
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
                          onClick={() =>
                            navigate(`/admin/courses/${course.id}`, {
                              state: { course },
                            })
                          }
                          title="View course details"
                          aria-label={`View details for ${course.title}`}
                          className="group/badge relative flex h-[60px] w-[60px] shrink-0 cursor-pointer items-center justify-center rounded-full mt-1"
                        >
                          <svg
                            viewBox="0 0 100 100"
                            className="h-full w-full animate-[spin_14s_linear_infinite] text-slate-700/70 transition-colors group-hover/badge:text-[#f0440a]"
                            aria-hidden="true"
                          >
                            <defs>
                              <path
                                id={`admin-course-circle-${course.id}`}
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
                                href={`#admin-course-circle-${course.id}`}
                                startOffset="0%"
                              >
                                • VIEW COURSE • DETAILS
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
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                  <th className="py-3.5 px-5">Course</th>
                  <th className="py-3.5 px-4">Instructor</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Submitted Date</th>
                  <th className="py-3.5 px-4">Approval Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-slate-500"
                    >
                      No courses match the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course) => {
                    const isPending = course.status === "pending";
                    const isApproved = course.status === "approved";
                    const isRejected = course.status === "rejected";

                    return (
                      <tr key={course.id} className="transition-colors">
                        {/* Thumbnail & Title */}
                        <td className="py-4 px-5">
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

                        {/* Instructor */}
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-700">
                            {course.instructor}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {course.instructorEmail}
                          </p>
                        </td>

                        {/* Fee & Rating */}
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-700">
                            {course.eduCategory}
                          </p>
                        </td>

                        {/* Date */}
                        <td className="py-4 px-4 text-slate-500">
                          {new Date(course.createdAt).toLocaleDateString()}
                        </td>

                        {/* Status */}
                        <td className="py-4 px-4">
                          <div className="flex flex-col items-start gap-0.5">
                            {isPending && (
                              <span className="text-xs font-bold text-amber-700">
                                Pending
                              </span>
                            )}
                            {isApproved && (
                              <span className="text-xs font-bold text-emerald-700">
                                Approved
                                {course.courseStatus === "published" ? " • Live" : ""}
                              </span>
                            )}
                            {isRejected && (
                              <span className="text-xs font-bold text-red-700">
                                Rejected
                              </span>
                            )}
                            {course.pendingVideosCount > 0 && (
                              <span className="text-[11px] font-semibold text-amber-700">
                                {course.pendingVideosCount} pending{" "}
                                {course.pendingVideosCount === 1
                                  ? "lesson"
                                  : "lessons"}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {(!isApproved || isRejected) && (
                              <button
                                type="button"
                                disabled={actionLoadingId === course.id}
                                onClick={() =>
                                  handleStatusChange(course.id, "approved")
                                }
                                title="Approve course"
                                aria-label={`Approve ${course.title}`}
                                className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 transition-colors hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                            )}

                            {(!isRejected || isApproved) && (
                              <button
                                type="button"
                                disabled={actionLoadingId === course.id}
                                onClick={() =>
                                  handleStatusChange(course.id, "rejected")
                                }
                                title="Reject course"
                                aria-label={`Reject ${course.title}`}
                                className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl bg-red-500/15 text-red-700 transition-colors hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/admin/courses/${course.id}`, {
                                  state: { course },
                                })
                              }
                              title="View course details"
                              aria-label={`View details for ${course.title}`}
                              className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl transition-colors bg-indigo-50 text-[#f0440a] hover:bg-indigo-100 hover:text-[#f0440a]"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </button>
                          </div>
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

      <RejectCourseModal
        open={Boolean(rejectTarget)}
        courseTitle={rejectTarget?.title}
        loading={rejectLoading}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
};

export default CourseManagementPanel;