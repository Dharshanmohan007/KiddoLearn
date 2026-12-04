import { useMemo, useState } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];

const MONTHLY_WEIGHTS = [0.22, 0.56, 0.72, 0.28, 0.5, 0.82, 0.68, 0.4];
const WEEKLY_WEIGHTS = [0.35, 0.62, 0.48, 0.76, 0.58, 0.88, 0.71, 0.52];

function buildSeriesForCourses(
  courses,
  selectedCourseId,
  period,
  metricDivisor = 1
) {
  const targetCourses =
    selectedCourseId === "all"
      ? courses
      : courses.filter((c) => c.id === selectedCourseId);

  const labels = period === "weekly" ? WEEKS : MONTHS;

  if (targetCourses.length === 0) {
    return {
      capacity: 100,
      points: labels.map((label) => ({ label, value: 0, pct: 0 })),
    };
  }

  const totalEnrolled = targetCourses.reduce(
    (sum, c) => sum + (Number(c.enrolledCount) || 0),
    0
  );
  const baseEnrolled = totalEnrolled > 0 ? totalEnrolled / metricDivisor : 0;

  if (baseEnrolled === 0) {
    return {
      capacity: 100,
      points: labels.map((label) => ({ label, value: 0, pct: 0 })),
    };
  }

  const weights = period === "weekly" ? WEEKLY_WEIGHTS : MONTHLY_WEIGHTS;
  const scale = period === "weekly" ? baseEnrolled * 0.04 : baseEnrolled * 0.16;

  // Deterministic gentle variation per course index so each course displays a distinct curve
  const courseSeed =
    selectedCourseId === "all"
      ? 0
      : Math.max(
          0,
          courses.findIndex((c) => c.id === selectedCourseId)
        );

  const rawPoints = labels.map((label, idx) => {
    const w = weights[(idx + courseSeed) % weights.length];
    const value = Math.max(10, Math.round(scale * w));
    return { label, value };
  });

  const peak = Math.max(1, ...rawPoints.map((p) => p.value));
  const stepUnit = peak > 1000 ? 50 : 20;
  const capacity = Math.ceil((peak * 1.35) / stepUnit) * stepUnit;

  return {
    capacity,
    points: rawPoints.map((pt) => ({
      ...pt,
      pct: Math.min(82, Math.max(14, Math.round((pt.value / capacity) * 100))),
    })),
  };
}

export default function CourseEnrollmentGraph({
  courses = [],
  title = "Student Enrollments",
  subtitlePrefix = "Enrolled students per course by",
  metricUnit = "students",
  metricDivisor = 1,
}) {
  const [period, setPeriod] = useState("monthly");
  const [selectedCourseId, setSelectedCourseId] = useState("all");
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const { capacity, points } = useMemo(
    () => buildSeriesForCourses(courses, selectedCourseId, period, metricDivisor),
    [courses, selectedCourseId, period, metricDivisor]
  );

  // Highlight peak bar by default so the floating pill badge is immediately visible like the reference
  const defaultHighlightIdx = useMemo(() => {
    let bestIdx = 0;
    let bestVal = -1;
    points.forEach((pt, idx) => {
      if (pt.value > bestVal) {
        bestVal = pt.value;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [points]);

  const activeIdx = hoveredIdx !== null ? hoveredIdx : defaultHighlightIdx;

  const yTicks = useMemo(() => {
    const step = capacity / 4;
    return [capacity, Math.round(step * 3), Math.round(step * 2), Math.round(step), 0];
  }, [capacity]);

  const formatTick = (val) => {
    if (val >= 1000) {
      return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
    }
    return String(val);
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {/* Header: Title + Course Filter + Weekly/Monthly Pill Switcher */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
          <p className="text-xs text-slate-500">
            {subtitlePrefix} {period === "weekly" ? "week" : "month"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Course Selector */}
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            aria-label="Filter enrollments by course"
            className="max-w-[165px] cursor-pointer truncate rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#f0440a]"
          >
            <option value="all">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>

          {/* Weekly / Monthly Segmented Pill Toggle */}
          <div className="inline-flex items-center rounded-full bg-slate-100 p-1">
            {["weekly", "monthly"].map((opt) => {
              const isActive = period === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPeriod(opt)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold capitalize transition-all ${
                    isActive
                      ? "bg-[#f0440a] text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Capsule / Pill Bar Chart (matches Reference Image 3) */}
      <div
        onMouseLeave={() => setHoveredIdx(null)}
        className="relative mt-3 flex min-h-[190px] flex-1 gap-3 pt-6 select-none lg:min-h-0"
      >
        {/* Y-Axis Labels */}
        <div className="flex flex-col justify-between pb-6 text-right text-[10px] font-medium text-slate-400">
          {yTicks.map((tick) => (
            <span key={tick} className="leading-none">
              {formatTick(tick)}
            </span>
          ))}
        </div>

        {/* Plot Area with Dashed Grid Lines + Capsule Bars */}
        <div className="relative flex flex-1 flex-col">
          {/* Horizontal Dashed Grid Lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between"
          >
            {yTicks.map((tick, idx) => (
              <div
                key={tick}
                className={`w-full border-b ${
                  idx === yTicks.length - 1
                    ? "border-slate-200/80"
                    : "border-dashed border-slate-200/70"
                }`}
              />
            ))}
          </div>

          {/* Capsule Columns */}
          <div className="relative z-10 grid flex-1 grid-cols-8 items-end gap-2 pb-6 sm:gap-3">
            {points.map((pt, idx) => {
              const isActive = activeIdx === idx;
              return (
                <div
                  key={pt.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className="group relative flex h-full cursor-pointer flex-col items-center justify-end"
                >
                  {/* Floating Percentage & Count Pill Badge */}
                  {isActive && (
                    <div
                      style={{ bottom: `calc(${Math.min(pt.pct, 74)}% + 8px)` }}
                      className="pointer-events-none absolute z-20 whitespace-nowrap rounded-xl border border-slate-100 bg-white px-2.5 py-1 text-center shadow-md transition-all"
                    >
                      <span className="block text-[11px] font-bold leading-tight text-[#f0440a]">
                        {pt.pct}%
                      </span>
                      <span className="block text-[9px] font-medium leading-tight text-slate-500">
                        {pt.value.toLocaleString("en-IN")} {metricUnit}
                      </span>
                    </div>
                  )}

                  {/* Full-Height Light Gray Track Capsule */}
                  <div className="relative flex h-full w-4 items-end overflow-hidden rounded-full bg-slate-200/70 sm:w-5 lg:w-[22px]">
                    {/* Active Orange Fill Pill */}
                    <div
                      style={{ height: `${pt.pct}%` }}
                      className={`w-full rounded-full transition-all duration-300 ${
                        isActive
                          ? "bg-[#f0440a] shadow-[0_4px_14px_rgba(240,68,10,0.35)]"
                          : "bg-[#ff5a2a]/90 group-hover:bg-[#f0440a]"
                      }`}
                    />
                  </div>

                  {/* X-Axis Month/Week Label */}
                  <span
                    className={`absolute -bottom-6 text-[10px] font-medium transition-colors sm:text-[11px] ${
                      isActive ? "font-bold text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
