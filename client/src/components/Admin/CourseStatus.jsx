import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const DEFAULT_COUNTS = {
  approved: 46,
  pending: 14,
  rejected: 8,
};

const DEFAULT_LABELS = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
};

export default function CourseStatus({
  counts = DEFAULT_COUNTS,
  viewAllTo = "/admin/courses",
  labels = DEFAULT_LABELS,
}) {
  const [hovered, setHovered] = useState(null);

  const total =
    (counts.approved || 0) + (counts.pending || 0) + (counts.rejected || 0);
  const safeTotal = Math.max(1, total);

  const segments = [
    {
      id: "approved",
      label: labels.approved || DEFAULT_LABELS.approved,
      value: counts.approved || 0,
      pct: Math.round(((counts.approved || 0) / safeTotal) * 100),
      barClass: "bg-[#f0440a]",
      dotClass: "bg-[#f0440a]",
      textClass: "text-[#f0440a]",
    },
    {
      id: "pending",
      label: labels.pending || DEFAULT_LABELS.pending,
      value: counts.pending || 0,
      pct: Math.round(((counts.pending || 0) / safeTotal) * 100),
      barClass: "bg-slate-900",
      dotClass: "bg-slate-900",
      textClass: "text-slate-700",
    },
    {
      id: "rejected",
      label: labels.rejected || DEFAULT_LABELS.rejected,
      value: counts.rejected || 0,
      pct: Math.round(((counts.rejected || 0) / safeTotal) * 100),
      barClass: "bg-slate-400",
      dotClass: "bg-slate-400",
      textClass: "text-slate-500",
    },
  ];

  return (
    <div className="flex h-full min-h-0 w-full flex-col justify-between gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-slate-500">
            Course Status
          </span>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {total}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Total Courses
            </span>
          </div>
        </div>

        <Link
          to={viewAllTo}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#f0440a] transition-colors hover:bg-indigo-100"
        >
          <span>View all</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Horizontal 3-segment glowing rounded bar */}
      <div className="my-auto">
        <div
          className="flex h-9 w-full items-center gap-1.5"
          role="img"
          aria-label={`Course status: ${counts.approved} approved, ${counts.pending} pending, ${counts.rejected} rejected`}
        >
          {segments.map((seg) => {
            if (seg.value <= 0) return null;
            const isDimmed = hovered && hovered !== seg.id;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHovered(seg.id)}
                onMouseLeave={() => setHovered(null)}
                style={{ width: `${Math.max(8, (seg.value / safeTotal) * 100)}%` }}
                title={`${seg.label}: ${seg.value} (${seg.pct}%)`}
                className={`h-full cursor-pointer rounded-xl transition-all duration-200 ${seg.barClass} ${
                  isDimmed ? "opacity-40" : "opacity-100 hover:scale-y-105"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* 3-Column Breakdown Legend */}
      <div className="grid grid-cols-3 gap-2">
        {segments.map((seg) => {
          const isActive = hovered === seg.id;
          return (
            <div
              key={seg.id}
              onMouseEnter={() => setHovered(seg.id)}
              onMouseLeave={() => setHovered(null)}
              className={`rounded-xl border px-2.5 py-2 transition-colors ${
                isActive
                  ? "border-slate-300 bg-slate-50"
                  : "border-slate-100 bg-slate-50/60"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className={`h-2 w-2 shrink-0 rounded-full ${seg.dotClass}`} />
                <span className="truncate text-[11px] font-medium text-slate-500">
                  {seg.label}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-slate-900">
                  {seg.value}
                </span>
                <span className={`text-[10px] font-semibold ${seg.textClass}`}>
                  {seg.pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
