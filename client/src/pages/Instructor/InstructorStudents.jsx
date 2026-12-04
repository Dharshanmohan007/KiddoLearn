import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  Mail,
  Phone,
  Search,
  Users,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import { useAuth } from "../../context/AuthContext";
import { fetchMyInstructorCourses } from "../../services/instructorApiService";
import {
  formatInrAmount,
  getInstructorFinanceTransactions,
} from "../../services/financeService";

const getStudentInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatPurchaseDateParts = (isoString) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return { dateLabel: "—", timeLabel: "" };
  }
  return {
    dateLabel: date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    timeLabel: date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
  };
};

export const InstructorStudents = () => {
  const { user } = useAuth();
  const [navbarSearch, setNavbarSearch] = useState("");
  const [nameSearch, setNameSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [instructorCourses, setInstructorCourses] = useState([]);

  useEffect(() => {
    fetchMyInstructorCourses(user)
      .then(setInstructorCourses)
      .catch(() => setInstructorCourses([]));
  }, [user]);
  const purchases = useMemo(
    () => getInstructorFinanceTransactions(user, instructorCourses),
    [user, instructorCourses]
  );

  const courseOptions = useMemo(() => {
    const titles = new Set();
    purchases.forEach((p) => {
      if (p.courseTitle) titles.add(p.courseTitle);
    });
    instructorCourses.forEach((c) => {
      if (c.title) titles.add(c.title);
    });
    return Array.from(titles).sort((a, b) => a.localeCompare(b));
  }, [purchases, instructorCourses]);

  const effectiveSearch = (nameSearch || navbarSearch).trim().toLowerCase();

  const filteredPurchases = useMemo(() => {
    return purchases.filter((entry) => {
      if (courseFilter !== "all" && entry.courseTitle !== courseFilter) {
        return false;
      }
      if (!effectiveSearch) return true;
      return String(entry.studentName || "")
        .toLowerCase()
        .includes(effectiveSearch);
    });
  }, [purchases, courseFilter, effectiveSearch]);

  const uniqueStudentCount = useMemo(() => {
    const keys = new Set(
      filteredPurchases.map((entry) =>
        String(entry.studentEmail || entry.studentName || entry.id).toLowerCase()
      )
    );
    return keys.size;
  }, [filteredPurchases]);

  const hasActiveFilters =
    Boolean(nameSearch.trim() || navbarSearch.trim()) || courseFilter !== "all";

  const handleResetFilters = () => {
    setNameSearch("");
    setNavbarSearch("");
    setCourseFilter("all");
  };

  return (
    <InstructorLayout
      searchQuery={navbarSearch}
      onSearchChange={setNavbarSearch}
    >
      <div className="min-w-0 space-y-5 p-4 sm:p-6">
        {/* Page Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f0440a]">
              / Enrolled Learners /
            </p>
            <h1 className="headfont mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Students
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Students who purchased full courses or individual chapters from your studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
              <Users className="h-3.5 w-3.5 text-[#f0440a]" />
              {uniqueStudentCount}{" "}
              {uniqueStudentCount === 1 ? "Student" : "Students"}
            </span>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-[#f0440a]">
              {filteredPurchases.length}{" "}
              {filteredPurchases.length === 1 ? "Purchase" : "Purchases"}
            </span>
          </div>
        </div>

        {/* Directory Table Panel */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          {/* Toolbar: Search by Name (left) + Course Filter Dropdown (right) */}
          <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="relative w-full sm:w-72 lg:w-80">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={nameSearch}
                onChange={(e) => setNameSearch(e.target.value)}
                placeholder="Search by student name..."
                aria-label="Search students by name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter students by course"
                className="max-w-[260px] cursor-pointer truncate rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#f0440a] focus:bg-white"
              >
                <option value="all">All Courses</option>
                {courseOptions.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Students Purchase Table */}
          {filteredPurchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
              <Users className="h-9 w-9 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No student purchases found
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Try searching with a different student name or selecting another course.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 cursor-pointer rounded-full bg-[#f0440a] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#cf3607]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="max-h-[460px] overflow-auto">
              <table className="w-full min-w-[740px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr>
                    <th className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 sm:px-5">
                      User Name
                    </th>
                    <th className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Contact Info
                    </th>
                    <th className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Course Name
                    </th>
                    <th className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 text-right text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 sm:px-5">
                      Purchased On
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white text-xs">
                  {filteredPurchases.map((entry) => {
                    const isChapter = entry.purchaseType === "single_chapter";
                    const { dateLabel, timeLabel } = formatPurchaseDateParts(
                      entry.createdAt
                    );

                    return (
                      <tr
                        key={entry.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        {/* USER NAME */}
                        <td className="border-b border-slate-100 px-4 py-3.5 align-top sm:px-5">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold text-[#f0440a]">
                              {getStudentInitials(entry.studentName)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">
                                {entry.studentName}
                              </p>
                              <p className="mt-0.5 font-mono text-[10px] font-medium uppercase text-slate-400">
                                #{entry.shortRef}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* CONTACT INFO */}
                        <td className="border-b border-slate-100 px-4 py-3.5 align-top">
                          <div className="space-y-1">
                            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                              <Mail className="h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                              <span className="truncate">
                                {entry.studentEmail || "Email not provided"}
                              </span>
                            </p>
                            <div>
                              <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                                <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                                <span>
                                  {entry.studentPhone || "Phone not provided"}
                                </span>
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* COURSE NAME */}
                        <td className="max-w-[320px] border-b border-slate-100 px-4 py-3.5 align-top">
                          <div className="flex items-start gap-2">
                            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                            <div className="min-w-0 flex-1">
                              <p
                                className="truncate font-semibold text-slate-900"
                                title={entry.courseTitle}
                              >
                                {entry.courseTitle}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                  {isChapter ? "Single Chapter" : "Full Course"}
                                </span>
                                <span className="text-[11px] font-bold tabular-nums text-emerald-600">
                                  {formatInrAmount(entry.totalPaid)}
                                </span>
                                {isChapter && entry.chapterTitle && (
                                  <span className="truncate text-[11px] text-slate-400">
                                    · {entry.chapterTitle}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* PURCHASED ON */}
                        <td className="border-b border-slate-100 px-4 py-3.5 text-right align-top sm:px-5">
                          <p className="inline-flex items-center justify-end gap-1.5 font-semibold text-slate-800">
                            <Calendar className="h-3.5 w-3.5 text-[#f0440a]" />
                            <span>{dateLabel}</span>
                          </p>
                          {timeLabel && (
                            <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-slate-400">
                              <Clock className="h-3 w-3 shrink-0" />
                              <span>{timeLabel}</span>
                            </p>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </InstructorLayout>
  );
};

export default InstructorStudents;
