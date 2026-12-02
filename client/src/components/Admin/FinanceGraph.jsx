import React, { useEffect, useId, useMemo, useRef, useState } from "react";

const DEFAULT_REVENUE = [
  { month: "Jan", revenue: 142000, label: "₹1.42L", enrollments: 210 },
  { month: "Feb", revenue: 168000, label: "₹1.68L", enrollments: 248 },
  { month: "Mar", revenue: 154000, label: "₹1.54L", enrollments: 230 },
  { month: "Apr", revenue: 212000, label: "₹2.12L", enrollments: 312 },
  { month: "May", revenue: 196000, label: "₹1.96L", enrollments: 288 },
  { month: "Jun", revenue: 248500, label: "₹2.49L", enrollments: 365 },
];

const BAR_COLORS = [
  "#f0440a",
  "#17191b",
  "#64748b",
  "#ff5a2a",
  "#292d32",
  "#f0440a",
];

function getSpirePath(x, y, width, height) {
  return `M${x},${y + height}C${x + width / 3},${y + height} ${x + width / 2},${y + height / 3} ${x + width / 2},${y}C${x + width / 2},${y + height / 3} ${x + (2 * width) / 3},${y + height} ${x + width},${y + height}Z`;
}

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString("en-IN")}`;
}

export default function FinanceGraph({ data }) {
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

  const latest = chartData[chartData.length - 1] || { revenue: 0 };
  const prev = chartData[chartData.length - 2] || latest;
  const deltaPct = prev.revenue
    ? ((latest.revenue - prev.revenue) / prev.revenue) * 100
    : 0;

  const pad = { top: 22, right: 10, bottom: 26, left: 42 };
  const chartW = Math.max(120, size.width - pad.left - pad.right);
  const chartH = Math.max(80, size.height - pad.top - pad.bottom);

  const maxVal = useMemo(() => {
    const raw = Math.max(100, ...chartData.map((d) => d.revenue || 0));
    if (raw <= 1000) return Math.ceil(raw / 200) * 200;
    if (raw <= 10000) return Math.ceil(raw / 2000) * 2000;
    if (raw <= 100000) return Math.ceil(raw / 20000) * 20000;
    return Math.ceil(raw / 50000) * 50000;
  }, [chartData]);

  const yTicks = useMemo(() => {
    const step = maxVal / 4;
    return [0, step, step * 2, step * 3, maxVal];
  }, [maxVal]);

  const bars = useMemo(() => {
    const count = Math.max(1, chartData.length);
    const slotW = chartW / count;
    const barW = Math.min(54, Math.max(24, slotW * 0.68));
    return chartData.map((d, i) => {
      const h = Math.max(4, (d.revenue / maxVal) * chartH);
      const x = pad.left + i * slotW + (slotW - barW) / 2;
      const y = pad.top + chartH - h;
      const color = BAR_COLORS[i % BAR_COLORS.length];
      return {
        ...d,
        index: i,
        x,
        y,
        width: barW,
        height: h,
        cx: x + barW / 2,
        color,
        path: getSpirePath(x, y, barW, h),
      };
    });
  }, [chartData, chartW, chartH, maxVal, pad.left, pad.top]);

  const activeBar = activeIdx !== null ? bars[activeIdx] : null;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {/* Header matching UserInstructorAreaGraph */}
      <div className="flex shrink-0 items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-500">
            Monthly Revenue
          </span>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {formatInr(latest.revenue)}
            </span>
            <span
              className={`text-xs font-semibold sm:text-sm ${
                deltaPct >= 0 ? "text-[#f0440a]" : "text-[#f0440a]"
              }`}
            >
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

      {/* Custom Shape Spire Bar Chart */}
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
          aria-label="Monthly revenue spire bar chart"
        >
          <defs>
            {bars.map((bar) => (
              <linearGradient
                key={bar.month}
                id={`spire-${uid}-${bar.index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={bar.color} stopOpacity="0.92" />
                {/* <stop offset="55%" stopColor={bar.color} stopOpacity="0.38" /> */}
                {/* <stop offset="100%" stopColor={bar.color} stopOpacity="0.06" /> */}
              </linearGradient>
            ))}
          </defs>

          {/* Y-axis Grid Lines & Labels */}
          {yTicks.map((tick) => {
            const y = pad.top + chartH - (tick / maxVal) * chartH;
            const shortLabel =
              tick === 0
                ? "₹0"
                : tick >= 100000
                  ? `₹${(tick / 100000).toFixed(tick % 100000 === 0 ? 0 : 1)}L`
                  : tick >= 1000
                    ? `₹${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}K`
                    : `₹${Math.round(tick)}`;
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={pad.left + chartW}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200/80"
                  strokeDasharray={tick === 0 ? undefined : "3 3"}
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

          {/* Spire Bars + Colored Value Labels */}
          {bars.map((bar) => {
            const isActive = activeIdx === bar.index;
            return (
              <g
                key={bar.month}
                onMouseEnter={() => setActiveIdx(bar.index)}
                className="cursor-pointer"
              >
                {/* Invisible hover column for easy targeting */}
                <rect
                  x={bar.x - 4}
                  y={pad.top}
                  width={bar.width + 8}
                  height={chartH}
                  fill="transparent"
                />
                <path
                  d={bar.path}
                  fill={`url(#spire-${uid}-${bar.index})`}
                  // style={{
                  //   opacity: activeIdx === null || isActive ? 1 : 0.65,
                  //   transition: "opacity 0.2s ease-out",
                  // }}
                />
                <text
                  x={bar.cx}
                  y={bar.y - 6}
                  textAnchor="middle"
                  fill={bar.color}
                  className="text-[10px] font-bold"
                >
                  {bar.label}
                </text>
                <text
                  x={bar.cx}
                  y={pad.top + chartH + 18}
                  textAnchor="middle"
                  className={`text-[10px] font-medium ${
                    isActive ? "fill-slate-900 font-bold" : "fill-slate-400"
                  }`}
                >
                  {bar.month}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Interactive Tooltip */}
        {activeBar && (
          <div
            style={{
              left: `${Math.min(Math.max(activeBar.cx, 70), size.width - 130)}px`,
              top: `${Math.max(4, activeBar.y - 54)}px`,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          >
            <p className="font-semibold text-slate-900">
              {activeBar.month} Revenue
            </p>
            <div className="mt-0.5 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeBar.color }}
              />
              <span className="font-bold text-slate-900">
                {formatInr(activeBar.revenue)}
              </span>
              <span className="text-[11px] text-slate-400">
                ({activeBar.enrollments} enrollments)
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
