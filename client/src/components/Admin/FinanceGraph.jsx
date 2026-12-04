import { useEffect, useId, useMemo, useRef, useState } from "react";

const DEFAULT_REVENUE = [
  { month: "Jan", revenue: 142000, label: "₹1.42L", enrollments: 210 },
  { month: "Feb", revenue: 168000, label: "₹1.68L", enrollments: 248 },
  { month: "Mar", revenue: 154000, label: "₹1.54L", enrollments: 230 },
  { month: "Apr", revenue: 212000, label: "₹2.12L", enrollments: 312 },
  { month: "May", revenue: 196000, label: "₹1.96L", enrollments: 288 },
  { month: "Jun", revenue: 248500, label: "₹2.49L", enrollments: 365 },
];

function getSmoothSplinePath(points) {
  if (!points || points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  return points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[idx - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, "");
}

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString("en-IN")}`;
}

function formatDefaultTick(tick) {
  return tick === 0
    ? "₹0"
    : `₹${(tick / 100000).toFixed(tick % 100000 === 0 ? 0 : 1)}L`;
}

export default function FinanceGraph({
  data = DEFAULT_REVENUE,
  title = "Monthly Revenue",
  metricFormatter = formatInr,
  yTickFormatter = formatDefaultTick,
  yMaxStep = 50000,
  tooltipSuffix = "Revenue",
  tooltipCountUnit = "enrollments",
  ariaLabel = "Monthly trend line chart",
}) {
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 400, height: 210 });
  const [activeIdx, setActiveIdx] = useState(null);
  const [mode, setMode] = useState("live");

  const chartData =
    mode === "live" && Array.isArray(data) && data.length > 0
      ? data
      : DEFAULT_REVENUE;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const latest = data[data.length - 1] || { revenue: 0, month: "" };
  const prev = data[data.length - 2] || latest;
  const deltaPct = prev.revenue
    ? ((latest.revenue - prev.revenue) / prev.revenue) * 100
    : 0;

  const pad = { top: 20, right: 16, bottom: 26, left: 42 };
  const chartW = Math.max(120, size.width - pad.left - pad.right);
  const chartH = Math.max(80, size.height - pad.top - pad.bottom);

  const maxVal = useMemo(() => {
    const raw = Math.max(yMaxStep, ...data.map((d) => d.revenue || 0));
    return Math.ceil(raw / yMaxStep) * yMaxStep;
  }, [data, yMaxStep]);

  const yTicks = useMemo(() => {
    const step = maxVal / 4;
    return [0, step, step * 2, step * 3, maxVal];
  }, [maxVal]);

  const points = useMemo(() => {
    const count = Math.max(1, data.length);
    const slotW = chartW / count;
    return data.map((d, i) => {
      const ratio = Math.max(0, Math.min(1, (d.revenue || 0) / maxVal));
      const x = pad.left + i * slotW + slotW / 2;
      const y = pad.top + chartH - ratio * chartH;
      return {
        ...d,
        index: i,
        x,
        y,
        slotW,
      };
    });
  }, [chartData, chartW, chartH, maxVal, pad.left, pad.top]);

  const linePath = useMemo(() => getSmoothSplinePath(points), [points]);
  const areaPath = useMemo(() => {
    if (!points.length || !linePath) return "";
    const bottomY = pad.top + chartH;
    return `${linePath} L ${points[points.length - 1].x} ${bottomY} L ${points[0].x} ${bottomY} Z`;
  }, [points, linePath, pad.top, chartH]);
  const activePoint = activeIdx !== null ? points[activeIdx] : null;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {/* Header matching CourseEnrollmentGraph & Admin cards */}
      <div className="flex shrink-0 items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-500">{title}</span>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {metricFormatter(latest.revenue)}
            </span>
            <span className="text-xs font-semibold text-[#f0440a] sm:text-sm">
              {deltaPct >= 0 ? "+" : ""}
              {deltaPct.toFixed(1)}% vs last month
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[10px] font-semibold">
            {["live", "sample"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setMode(opt)}
                className={`cursor-pointer rounded-md px-2 py-1 capitalize transition ${
                  mode === opt
                    ? "bg-white text-[#f0440a] shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#f0440a]">
            {chartData[0]?.month} – {latest.month}
          </span>
        </div>
      </div>

      {/* Smooth Spline Line Graph */}
      <div
        ref={containerRef}
        onMouseLeave={() => setActiveIdx(null)}
        className="relative mt-2 h-[200px] w-full flex-1 select-none lg:h-auto lg:min-h-0"
      >
        <svg
          width={size.width}
          height={size.height}
          className="block h-full w-full overflow-visible"
          role="img"
          aria-label={ariaLabel}
        >
          <defs>
            <linearGradient
              id={`rev-line-${uid}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#ff7650" />
              <stop offset="50%" stopColor="#f85a2d" />
              <stop offset="100%" stopColor="#f0440a" />
            </linearGradient>

            <linearGradient id={`rev-shade-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0440a" stopOpacity="0.26" />
              <stop offset="65%" stopColor="#f0440a" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#f0440a" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Dashed Horizontal Grid Lines & Y-axis Labels */}
          {yTicks.map((tick) => {
            const y = pad.top + chartH - (tick / maxVal) * chartH;
            const shortLabel = yTickFormatter(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={pad.left + chartW}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-medium"
                >
                  {shortLabel}
                </text>
              </g>
            );
          })}

          {/* Soft Orange Area Shade Under Revenue Curve */}
          {areaPath && (
            <path d={areaPath} fill={`url(#rev-shade-${uid})`} />
          )}

          {/* Smooth Undulating KiddoLearn Orange Spline */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={`url(#rev-line-${uid})`}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                filter: "drop-shadow(0 3px 6px rgba(240, 68, 10, 0.18))",
              }}
            />
          )}

          {/* Data Point Nodes, X-axis Month Labels & Hover Hit Columns */}
          {points.map((pt) => {
            const isActive = activeIdx === pt.index;
            return (
              <g
                key={pt.month}
                onMouseEnter={() => setActiveIdx(pt.index)}
                className="cursor-pointer"
              >
                <rect
                  x={pt.x - pt.slotW / 2}
                  y={pad.top}
                  width={pt.slotW}
                  height={chartH + 22}
                  fill="transparent"
                />

                {isActive && (
                  <>
                    <line
                      x1={pt.x}
                      y1={pad.top}
                      x2={pt.x}
                      y2={pad.top + chartH}
                      stroke="#ff7650"
                      strokeOpacity="0.4"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={12}
                      fill="#f0440a"
                      fillOpacity="0.14"
                    />
                  </>
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 7 : 5.5}
                  fill={isActive ? "#f0440a" : "#ff5a2a"}
                  stroke="var(--app-surface, #ffffff)"
                  strokeWidth="2.5"
                  style={{ transition: "r 0.15s ease-out" }}
                />

                <text
                  x={pt.x}
                  y={pad.top + chartH + 18}
                  textAnchor="middle"
                  className={`text-[10px] ${
                    isActive
                      ? "fill-slate-900 font-bold"
                      : "fill-slate-400 font-medium"
                  }`}
                >
                  {pt.month}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Interactive Tooltip */}
        {activePoint && (
          <div
            style={{
              left: `${Math.min(Math.max(activePoint.x, 76), size.width - 130)}px`,
              top: `${Math.max(4, activePoint.y - 54)}px`,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          >
            <p className="font-semibold text-slate-900">
              {activePoint.month} {tooltipSuffix}
            </p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#f0440a]" />
              <span className="font-bold text-slate-900">
                {metricFormatter(activePoint.revenue)}
              </span>
              {activePoint.enrollments !== undefined && (
                <span className="text-[11px] text-slate-400">
                  ({activePoint.enrollments} {tooltipCountUnit})
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
