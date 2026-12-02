import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MoreHorizontal } from "lucide-react";

const formatShortCourseName = (title = "") => {
  const base = String(title).split(":")[0].trim();
  return base || "Course";
};

export default function CourseProgressCard({
  items = [],
  completedLessons = 0,
  totalLessons = 0,
  overallPct = 0,
  viewDetailsTo = "/student/my-learning",
  onCourseClick,
  emptyMessage = "Purchase a course from Explore to track completed lessons.",
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const courseCountLabel = String(items.length).padStart(2, "0");
  const isCompactList = items.length >= 6;

  return (
    <div className="flex h-full min-h-0 w-full flex-col justify-between gap-3">
      {/* Top Header */}
      <div className="flex shrink-0 items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            aria-hidden="true"
            className="headfont flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-xs font-bold text-[#f0440a]"
          >
            {courseCountLabel}
          </div>
          <div className="min-w-0">
            <h2 className="headfont text-base font-bold leading-tight text-slate-900 sm:text-[17px]">
              Course progress
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              Lessons completed across enrolled courses
            </p>
          </div>
        </div>

        <Link
          to={viewDetailsTo}
          aria-label="Open My Learning"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Link>
      </div>

      {/* Headline KPI Summary */}
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <span className="headfont text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px] leading-none">
          {completedLessons} / {totalLessons}
        </span>
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-[#f0440a]">
          {overallPct}% done
        </span>
      </div>

      {/* Horizontal Progress Bars per Course */}
      {items.length === 0 ? (
        <div className="my-auto flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center text-xs font-medium text-slate-500">
          {emptyMessage}
        </div>
      ) : (
        <div
          className={`my-auto flex min-h-0 flex-1 flex-col justify-center overflow-y-auto pr-0.5 ${
            isCompactList ? "gap-2" : "gap-2.5"
          }`}
          role="list"
          aria-label="Completed lessons per purchased course"
        >
          {items.map((item) => {
            const isHovered = hoveredId === item.id;
            const isDimmed = hoveredId !== null && !isHovered;
            const fillWidth =
              item.completed > 0 ? `${Math.max(5, Math.min(100, item.pct))}%` : "0%";

            return (
              <button
                key={item.id}
                type="button"
                role="listitem"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onCourseClick?.(item)}
                title={`${item.fullTitle} — ${item.completed} of ${item.total} lessons (${item.pct}%)`}
                className={`group flex w-full cursor-pointer items-center gap-3 rounded-lg py-0.5 text-left transition-opacity ${
                  isDimmed ? "opacity-55" : "opacity-100"
                }`}
              >
                <span
                  className={`w-28 shrink-0 truncate text-xs transition-colors sm:w-36 ${
                    isHovered
                      ? "font-semibold text-slate-900"
                      : "font-medium text-slate-500"
                  }`}
                >
                  {formatShortCourseName(item.fullTitle)}
                </span>

                <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-indigo-50">
                  <div
                    style={{ width: fillWidth }}
                    className={`h-full rounded-full bg-gradient-to-r from-[#f0440a] via-[#f85a2d] to-[#ff7650] transition-all duration-300 ${
                      isHovered
                        ? "shadow-[0_2px_10px_rgba(240,68,10,0.35)]"
                        : ""
                    }`}
                  />
                </div>

                <span className="w-20 shrink-0 text-right text-xs tabular-nums sm:w-24">
                  <span className="font-semibold text-slate-700">
                    {item.completed}/{item.total}
                  </span>{" "}
                  <span className="text-[11px] font-medium text-slate-400">
                    {item.pct}%
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Footer */}
      <div className="flex shrink-0 items-center justify-between border-t border-slate-100 pt-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#f0440a]" />
          <span className="text-xs font-medium text-slate-400">Live data</span>
        </div>

        <Link
          to={viewDetailsTo}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 transition-colors hover:text-[#f0440a]"
        >
          <span>View details</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
