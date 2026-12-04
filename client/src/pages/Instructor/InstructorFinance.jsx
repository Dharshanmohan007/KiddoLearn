import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  GitFork,
  IndianRupee,
  Layers,
  Search,
  TrendingUp,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import { useAuth } from "../../context/AuthContext";
import { fetchMyInstructorCourses } from "../../services/instructorApiService";
import {
  exportFinanceReportCsv,
  formatInrAmount,
  formatSplitTimestamp,
  getInstructorFinanceTransactions,
} from "../../services/financeService";

const PURCHASE_FILTER_PILLS = [
  { id: "all", label: "All" },
  { id: "full_course", label: "Full Course" },
  { id: "single_chapter", label: "Single Chapter" },
];

const getDefaultDateBounds = () => {
  const activeYear = Math.max(2026, new Date().getFullYear());
  return {
    startDate: "2026-01-01",
    endDate: `${activeYear}-12-31`,
  };
};

export const InstructorFinance = () => {
  const { user } = useAuth();
  const initialDates = useMemo(() => getDefaultDateBounds(), []);

  const [navbarSearch, setNavbarSearch] = useState("");
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [purchaseFilter, setPurchaseFilter] = useState("all");
  const [startDate, setStartDate] = useState(initialDates.startDate);
  const [endDate, setEndDate] = useState(initialDates.endDate);
  const [instructorCourses, setInstructorCourses] = useState([]);

  useEffect(() => {
    fetchMyInstructorCourses(user)
      .then(setInstructorCourses)
      .catch(() => setInstructorCourses([]));
  }, [user]);
  const allTransactions = useMemo(
    () => getInstructorFinanceTransactions(user, instructorCourses),
    [user, instructorCourses]
  );

  // Date-windowed pool drives top KPI cards and course dropdown options
  const dateFilteredTransactions = useMemo(() => {
    const startMs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : null;
    const endMs = endDate ? new Date(`${endDate}T23:59:59.999`).getTime() : null;

    return allTransactions.filter((txn) => {
      const createdMs = new Date(txn.createdAt).getTime();
      if (Number.isNaN(createdMs)) return true;
      if (startMs !== null && createdMs < startMs) return false;
      if (endMs !== null && createdMs > endMs) return false;
      return true;
    });
  }, [allTransactions, startDate, endDate]);

  const courseFilterOptions = useMemo(() => {
    const titles = new Set();
    dateFilteredTransactions.forEach((txn) => {
      if (txn.courseTitle) titles.add(txn.courseTitle);
    });
    instructorCourses.forEach((course) => {
      if (course.title) titles.add(course.title);
    });
    return Array.from(titles).sort((a, b) => a.localeCompare(b));
  }, [dateFilteredTransactions, instructorCourses]);

  const combinedSearchQuery = (ledgerSearch || navbarSearch).trim().toLowerCase();

  const courseAndSearchTransactions = useMemo(() => {
    return dateFilteredTransactions.filter((txn) => {
      if (courseFilter !== "all" && txn.courseTitle !== courseFilter) {
        return false;
      }
      if (!combinedSearchQuery) return true;
      return [
        txn.orderId,
        txn.shortRef,
        txn.studentName,
        txn.studentEmail,
        txn.courseTitle,
        txn.chapterTitle,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(combinedSearchQuery));
    });
  }, [dateFilteredTransactions, courseFilter, combinedSearchQuery]);

  const filterCounts = useMemo(
    () => ({
      all: courseAndSearchTransactions.length,
      full_course: courseAndSearchTransactions.filter(
        (t) => t.purchaseType === "full_course"
      ).length,
      single_chapter: courseAndSearchTransactions.filter(
        (t) => t.purchaseType === "single_chapter"
      ).length,
    }),
    [courseAndSearchTransactions]
  );

  const visibleTransactions = useMemo(() => {
    if (purchaseFilter === "all") return courseAndSearchTransactions;
    return courseAndSearchTransactions.filter(
      (txn) => txn.purchaseType === purchaseFilter
    );
  }, [courseAndSearchTransactions, purchaseFilter]);

  const tableTotals = useMemo(
    () =>
      visibleTransactions.reduce(
        (acc, txn) => {
          acc.totalPaid += Number(txn.totalPaid) || 0;
          acc.instructorSplit += Number(txn.instructorSplit) || 0;
          acc.platformSplit += Number(txn.platformSplit) || 0;
          return acc;
        },
        { totalPaid: 0, instructorSplit: 0, platformSplit: 0 }
      ),
    [visibleTransactions]
  );

  const kpis = useMemo(() => {
    return dateFilteredTransactions.reduce(
      (acc, txn) => {
        const paid = Number(txn.totalPaid) || 0;
        const instShare = Number(txn.instructorSplit) || 0;
        const platShare = Number(txn.platformSplit) || 0;

        acc.grossVolume += paid;
        acc.platformSplit += platShare;
        acc.instructorSplit += instShare;
        if (txn.status !== "SETTLED") {
          acc.inTransit += instShare;
        }
        return acc;
      },
      { grossVolume: 0, platformSplit: 0, instructorSplit: 0, inTransit: 0 }
    );
  }, [dateFilteredTransactions]);

  const handleExportReport = () => {
    if (visibleTransactions.length === 0) {
      toast.info("No split transactions match the active filter to export.");
      return;
    }
    exportFinanceReportCsv(visibleTransactions, { startDate, endDate });
    toast.success(
      `Exported ${visibleTransactions.length} split settlement record(s) to CSV.`
    );
  };

  return (
    <InstructorLayout
      searchQuery={navbarSearch}
      onSearchChange={setNavbarSearch}
    >
      <div className="min-w-0 space-y-5 p-4 sm:p-6">
        {/* Page Header + Date Filter + Export Report */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f0440a]">
              / Split Payment Ledger /
            </p>
            <h1 className="headfont mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Finance &amp; Split Settlements
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
              <input
                type="date"
                aria-label="Settlement start date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="cursor-pointer bg-transparent text-xs font-medium text-slate-700 outline-none"
              />
              <span className="text-[11px] font-medium text-slate-400">to</span>
              <input
                type="date"
                aria-label="Settlement end date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="cursor-pointer bg-transparent text-xs font-medium text-slate-700 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {/* Card 1: Dark Hero Volume Card */}
          <div
            className="relative overflow-hidden rounded-2xl bg-[#0a0605] p-4 text-white shadow-sm sm:p-5"
            style={{
              backgroundImage:
                "radial-gradient(120% 90% at 15% 100%, rgba(240, 68, 10, 0.30) 0%, rgba(10, 6, 5, 0) 65%)",
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">
                Gross Payment Volume
              </span>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/10 text-[#ff7650]">
                <IndianRupee className="h-4 w-4" />
              </span>
            </div>
            <p className="headfont mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
              {formatInrAmount(kpis.grossVolume)}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#ff7650]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Live split payment volume</span>
            </p>
          </div>

          {/* Card 2: Platform Split (20%) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Platform Split (20%)
              </span>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-50 text-[#f0440a]">
                <Layers className="h-4 w-4" />
              </span>
            </div>
            <p className="headfont mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
              {formatInrAmount(kpis.platformSplit)}
            </p>
            <p className="mt-2 text-[11px] font-semibold text-emerald-600">
              Auto-routed at checkout
            </p>
          </div>

          {/* Card 3: Instructor Split (80%) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Instructor Split (80%)
              </span>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <GitFork className="h-4 w-4" />
              </span>
            </div>
            <p className="headfont mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
              {formatInrAmount(kpis.instructorSplit)}
            </p>
            <p className="mt-2 text-[11px] font-medium text-slate-500">
              Auto-split to linked accounts
            </p>
          </div>

          {/* Card 4: In-Transit (T+2 Bank) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                In-Transit (T+2 Bank)
              </span>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <p className="headfont mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
              {formatInrAmount(kpis.inTransit)}
            </p>
            <p className="mt-2 text-[11px] font-semibold text-[#f0440a]">
              99.4% auto-split success rate
            </p>
          </div>
        </div>

        {/* Split Transactions Ledger Panel */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          {/* Toolbar: Left Search Input + Right Course Dropdown & Purchase Type Pills */}
          <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full sm:w-72 lg:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                placeholder="Search order, student, course..."
                aria-label="Search split transactions"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter transactions by course name"
                className="max-w-[230px] cursor-pointer truncate rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#f0440a] focus:bg-white"
              >
                <option value="all">All Courses</option>
                {courseFilterOptions.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                {PURCHASE_FILTER_PILLS.map((pill) => {
                  const isActive = purchaseFilter === pill.id;
                  const count = filterCounts[pill.id] ?? 0;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setPurchaseFilter(pill.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-white text-slate-900 shadow-2xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          isActive
                            ? "bg-indigo-50 text-[#f0440a]"
                            : "bg-slate-200/70 text-slate-600"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Internally Scrollable Table with Sticky Header and Sticky Total Row */}
          {visibleTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No split transactions found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting your date range, course selection, or search filter.
              </p>
            </div>
          ) : (
            <div className="max-h-[360px] overflow-auto">
              <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr>
                    <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 sm:px-5">
                      Order ID
                    </th>
                    <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Course &amp; Item
                    </th>
                    <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Buyer
                    </th>
                    <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Total Paid
                    </th>
                    <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Instructor (80%)
                    </th>
                    <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Platform (20%)
                    </th>
                    <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-4 py-3 text-right text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 sm:px-5">
                      Split Status
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white text-xs">
                  {visibleTransactions.map((txn) => {
                    const isSettled = txn.status === "SETTLED";
                    const isChapter = txn.purchaseType === "single_chapter";
                    return (
                      <tr
                        key={txn.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        {/* ORDER ID */}
                        <td className="border-b border-slate-100 px-4 py-3.5 align-top sm:px-5">
                          <p className="font-mono text-xs font-bold text-slate-900">
                            {txn.orderId}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] font-medium uppercase text-slate-400">
                            {txn.shortRef}
                          </p>
                        </td>

                        {/* COURSE & ITEM */}
                        <td className="max-w-[300px] border-b border-slate-100 px-4 py-3.5 align-top">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-start gap-1.5">
                              <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                              <div className="min-w-0">
                                <p
                                  className="truncate font-semibold text-slate-900"
                                  title={txn.courseTitle}
                                >
                                  {txn.courseTitle}
                                </p>
                                {isChapter && txn.chapterTitle && (
                                  <p
                                    className="mt-0.5 truncate text-[11px] text-slate-500"
                                    title={txn.chapterTitle}
                                  >
                                    {txn.chapterTitle}
                                  </p>
                                )}
                              </div>
                            </div>
                            <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {isChapter ? "Single Chapter" : "Full Course"}
                            </span>
                          </div>
                        </td>

                        {/* BUYER (User who bought the course) */}
                        <td className="border-b border-slate-100 px-4 py-3.5 align-top">
                          <p className="font-semibold text-slate-800">
                            {txn.studentName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {txn.studentEmail || "Verified Student"}
                          </p>
                        </td>

                        {/* TOTAL PAID */}
                        <td className="border-b border-slate-100 px-4 py-3.5 align-top font-bold tabular-nums text-slate-900">
                          {formatInrAmount(txn.totalPaid)}
                        </td>

                        {/* INSTRUCTOR (80%) */}
                        <td className="border-b border-slate-100 px-4 py-3.5 align-top font-bold tabular-nums text-emerald-600">
                          {formatInrAmount(txn.instructorSplit)}
                        </td>

                        {/* PLATFORM (20%) */}
                        <td className="border-b border-slate-100 px-4 py-3.5 align-top font-bold tabular-nums text-[#f0440a]">
                          {formatInrAmount(txn.platformSplit)}
                        </td>

                        {/* SPLIT STATUS */}
                        <td className="border-b border-slate-100 px-4 py-3.5 text-right align-top sm:px-5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              isSettled
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {isSettled ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            {isSettled ? "SETTLED" : "IN-TRANSIT"}
                          </span>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatSplitTimestamp(txn.createdAt)}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {/* Sticky Total Row */}
                <tfoot>
                  <tr>
                    <td
                      colSpan={3}
                      className="sticky bottom-0 z-20 border-t-2 border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-900 sm:px-5"
                    >
                      Total ({visibleTransactions.length}{" "}
                      {visibleTransactions.length === 1 ? "order" : "orders"})
                    </td>
                    <td className="sticky bottom-0 z-20 border-t-2 border-slate-200 bg-slate-50 px-4 py-3 text-xs font-extrabold tabular-nums text-slate-900">
                      {formatInrAmount(tableTotals.totalPaid)}
                    </td>
                    <td className="sticky bottom-0 z-20 border-t-2 border-slate-200 bg-slate-50 px-4 py-3 text-xs font-extrabold tabular-nums text-emerald-600">
                      {formatInrAmount(tableTotals.instructorSplit)}
                    </td>
                    <td className="sticky bottom-0 z-20 border-t-2 border-slate-200 bg-slate-50 px-4 py-3 text-xs font-extrabold tabular-nums text-[#f0440a]">
                      {formatInrAmount(tableTotals.platformSplit)}
                    </td>
                    <td className="sticky bottom-0 z-20 border-t-2 border-slate-200 bg-slate-50 px-4 py-3 text-right text-[11px] font-semibold text-slate-500 sm:px-5">
                      80 / 20 Split
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      </div>
    </InstructorLayout>
  );
};

export default InstructorFinance;
