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

function formatDefaultTick(tick) {
  if (tick === 0) return "₹0";
  if (tick >= 10000000) {
    const cr = tick / 10000000;
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(1)}Cr`;
  }
  if (tick >= 100000) {
    const l = tick / 100000;
    return `₹${Number.isInteger(l) ? l : l.toFixed(1)}L`;
  }
  if (tick >= 1000) {
    const k = tick / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return `₹${Math.round(tick)}`;
}

function computeDynamicMax(rows) {
  const highest = Math.max(0, ...rows.map((d) => Number(d.revenue) || 0));
  if (highest <= 0) return 1000;
  const magnitude = Math.pow(10, Math.floor(Math.log10(highest)));
  const normalized = highest / magnitude;
  let niceFactor = 10;
  if (normalized <= 1) niceFactor = 1;
  else if (normalized <= 1.5) niceFactor = 1.5;
  else if (normalized <= 2) niceFactor = 2;
  else if (normalized <= 2.5) niceFactor = 2.5;
  else if (normalized <= 5) niceFactor = 5;
  else if (normalized <= 7.5) niceFactor = 7.5;
  return niceFactor * magnitude;
}

export default function FinanceGraph({
  data = [],
  loading = false,
  title = "Monthly Revenue",
  metricFormatter = formatInr,
  yTickFormatter = formatDefaultTick,
  tooltipSuffix = "Revenue",
  tooltipCountUnit = "enrollments",
  ariaLabel = "Monthly revenue spire bar chart",
}) {
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 400, height: 210 });
  const [activeIdx, setActiveIdx] = useState(null);
  const [mode, setMode] = useState("live");

  const chartData =
    mode === "sample"
      ? DEFAULT_REVENUE
      : Array.isArray(data)
        ? data
        : [];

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

  const latest = chartData[chartData.length - 1] || { revenue: 0, month: "" };
  const prev = chartData[chartData.length - 2] || latest;
  const deltaPct = prev.revenue
    ? ((latest.revenue - prev.revenue) / prev.revenue) * 100
    : 0;

  const pad = { top: 24, right: 16, bottom: 26, left: 48 };
  const chartW = Math.max(120, size.width - pad.left - pad.right);
  const chartH = Math.max(80, size.height - pad.top - pad.bottom);

  const maxVal = useMemo(() => computeDynamicMax(chartData), [chartData]);

  const yTicks = useMemo(() => {
    const step = maxVal / 4;
    return [0, step, step * 2, step * 3, maxVal];
  }, [maxVal]);

  const bars = useMemo(() => {
    const count = Math.max(1, chartData.length);
    const slotW = chartW / count;
    const barW = Math.min(46, slotW * 0.56);

    return chartData.map((d, i) => {
      const rev = Number(d.revenue) || 0;
      const h = Math.max(rev > 0 ? 6 : 2, (rev / maxVal) * chartH);
      const x = pad.left + i * slotW + (slotW - barW) / 2;
      const y = pad.top + chartH - h;
      const color = BAR_COLORS[i % BAR_COLORS.length];
      return {
        ...d,
        revenue: rev,
        label: d.label || formatDefaultTick(rev),
        index: i,
        x,
        y,
        width: barW,
        height: h,
        cx: x + barW / 2,
        slotW,
        color,
        path: getSpirePath(x, y, barW, h),
      };
    });
  }, [chartData, chartW, chartH, maxVal, pad.left, pad.top]);

  const activeBar = activeIdx !== null ? bars[activeIdx] : null;
  const isInitialLoading = mode === "live" && loading;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {isInitialLoading ? (
        <div className="flex h-full min-h-0 w-full animate-pulse flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="h-3.5 w-28 rounded bg-slate-200" />
              <div className="flex items-center gap-2">
                <div className="h-7 w-24 rounded-lg bg-slate-200" />
                <div className="h-4 w-28 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-6 w-28 rounded-full bg-slate-100" />
          </div>
          <div
            ref={containerRef}
            className="flex min-h-0 flex-1 items-end justify-between gap-4 px-4 pb-3 pt-4"
          >
            {[35, 55, 42, 70, 58, 88].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="w-8 rounded-t-full bg-slate-200/80"
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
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

              {chartData.length > 0 && (
                <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#f0440a]">
                  {chartData[0]?.month} – {latest.month}
                </span>
              )}
            </div>
          </div>

          {/* Spire / Pointed Bar Graph */}
          <div
            ref={containerRef}
            onMouseLeave={() => setActiveIdx(null)}
            className="relative mt-2 h-[200px] w-full flex-1 select-none lg:h-auto lg:min-h-0"
          >
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No revenue data available yet.
              </div>
            ) : (
              <svg
                width={size.width}
                height={size.height}
                className="block h-full w-full overflow-visible"
                role="img"
                aria-label={ariaLabel}
              >
                <defs>
                  {bars.map((bar) => (
                    <linearGradient
                      key={bar.index}
                      id={`spire-${uid}-${bar.index}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor={bar.color} stopOpacity="1" />
                      <stop offset="100%" stopColor={bar.color} stopOpacity="0.82" />
                    </linearGradient>
                  ))}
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

                {/* Spire Bars & Value Labels */}
                {bars.map((bar) => {
                  const isActive = activeIdx === bar.index;
                  const dimmed = activeIdx !== null && !isActive;
                  return (
                    <g
                      key={bar.month}
                      onMouseEnter={() => setActiveIdx(bar.index)}
                      className="cursor-pointer"
                      style={{
                        opacity: dimmed ? 0.45 : 1,
                        transition: "opacity 0.15s ease-out",
                      }}
                    >
                      <rect
                        x={bar.cx - bar.slotW / 2}
                        y={pad.top}
                        width={bar.slotW}
                        height={chartH + 22}
                        fill="transparent"
                      />

                      <path
                        d={bar.path}
                        fill={`url(#spire-${uid}-${bar.index})`}
                      />

                      <text
                        x={bar.cx}
                        y={Math.max(12, bar.y - 7)}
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
                        className={`text-[10px] ${
                          isActive
                            ? "fill-slate-900 font-bold"
                            : "fill-slate-400 font-medium"
                        }`}
                      >
                        {bar.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}

            {/* Interactive Tooltip */}
            {activeBar && (
              <div
                style={{
                  left: `${Math.min(Math.max(activeBar.cx, 76), size.width - 130)}px`,
                  top: `${Math.max(4, activeBar.y - 54)}px`,
                }}
                className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
              >
                <p className="font-semibold text-slate-900">
                  {activeBar.month} {tooltipSuffix}
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: activeBar.color }}
                  />
                  <span className="font-bold text-slate-900">
                    {metricFormatter(activeBar.revenue)}
                  </span>
                  {activeBar.enrollments !== undefined && (
                    <span className="text-[11px] text-slate-400">
                      ({activeBar.enrollments} {tooltipCountUnit})
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
