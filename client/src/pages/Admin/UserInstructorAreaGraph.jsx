import React, { useEffect, useId, useMemo, useRef, useState } from "react";

const DEFAULT_DATA = [
  { date: "Jan 1", month: "Jan", students: 185, instructors: 42 },
  { date: "Jan 15", month: "Jan", students: 185, instructors: 42 },
  { date: "Jan 22", month: "Jan", students: 220, instructors: 58 },
  { date: "Feb 1", month: "Feb", students: 220, instructors: 58 },
  { date: "Feb 15", month: "Feb", students: 265, instructors: 58 },
  { date: "Feb 22", month: "Feb", students: 265, instructors: 74 },
  { date: "Mar 1", month: "Mar", students: 265, instructors: 74 },
  { date: "Mar 15", month: "Mar", students: 325, instructors: 92 },
  { date: "Mar 22", month: "Mar", students: 325, instructors: 92 },
  { date: "Apr 1", month: "Apr", students: 325, instructors: 118 },
  { date: "Apr 15", month: "Apr", students: 245, instructors: 118 },
  { date: "Apr 22", month: "Apr", students: 280, instructors: 105 },
  { date: "May 1", month: "May", students: 280, instructors: 105 },
  { date: "May 15", month: "May", students: 340, instructors: 128 },
  { date: "May 22", month: "May", students: 340, instructors: 128 },
  { date: "Jun 1", month: "Jun", students: 385, instructors: 146 },
];

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(2)} ${p0.y.toFixed(2)}, ${cx.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export const UserInstructorAreaGraph = ({ data }) => {
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 560, height: 210 });
  const [hoverIdx, setHoverIdx] = useState(null);
  const [mode, setMode] = useState("live");

  const chartData =
    mode === "live" && Array.isArray(data) && data.length > 0
      ? data
      : DEFAULT_DATA;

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

  const latest = chartData[chartData.length - 1] || { students: 0, instructors: 0 };
  const prevMonth = chartData[chartData.length - 2] || latest;
  const isLiveMode = mode === "live" && Array.isArray(data) && data.length > 0;
  const totalStudents = useMemo(
    () =>
      isLiveMode
        ? chartData.reduce((sum, d) => sum + (d.students || 0), 0)
        : latest.students,
    [chartData, isLiveMode, latest.students]
  );
  const totalInstructors = useMemo(
    () =>
      isLiveMode
        ? chartData.reduce((sum, d) => sum + (d.instructors || 0), 0)
        : latest.instructors,
    [chartData, isLiveMode, latest.instructors]
  );
  const deltaPct = prevMonth.students
    ? ((latest.students - prevMonth.students) / prevMonth.students) * 100
    : 0;

  const pad = { top: 14, right: 12, bottom: 26, left: 36 };
  const chartW = Math.max(120, size.width - pad.left - pad.right);
  const chartH = Math.max(80, size.height - pad.top - pad.bottom);

  const maxVal = useMemo(() => {
    const raw = Math.max(
      4,
      ...chartData.map((d) => Math.max(d.students || 0, d.instructors || 0))
    );
    if (raw <= 10) return Math.ceil(raw / 4) * 4;
    if (raw <= 40) return Math.ceil(raw / 10) * 10;
    if (raw <= 100) return Math.ceil(raw / 20) * 20;
    return Math.ceil(raw / 100) * 100;
  }, [chartData]);

  const yTicks = useMemo(() => {
    const step = maxVal / 4;
    return [0, step, step * 2, step * 3, maxVal];
  }, [maxVal]);

  const {
    studentPts,
    instructorPts,
    studentLine,
    studentArea,
    instructorLine,
    instructorArea,
  } = useMemo(() => {
    const count = Math.max(1, chartData.length - 1);
    const sPts = chartData.map((d, i) => ({
      x: pad.left + (i / count) * chartW,
      y: pad.top + chartH - (d.students / maxVal) * chartH,
      item: d,
    }));
    const iPts = chartData.map((d, i) => ({
      x: pad.left + (i / count) * chartW,
      y: pad.top + chartH - (d.instructors / maxVal) * chartH,
      item: d,
    }));

    const sLine = buildSmoothPath(sPts);
    const iLine = buildSmoothPath(iPts);
    const bottomY = (pad.top + chartH).toFixed(2);
    const sArea = sPts.length
      ? `${sLine} L ${sPts[sPts.length - 1].x.toFixed(2)} ${bottomY} L ${sPts[0].x.toFixed(2)} ${bottomY} Z`
      : "";
    const iArea = iPts.length
      ? `${iLine} L ${iPts[iPts.length - 1].x.toFixed(2)} ${bottomY} L ${iPts[0].x.toFixed(2)} ${bottomY} Z`
      : "";

    return {
      studentPts: sPts,
      instructorPts: iPts,
      studentLine: sLine,
      studentArea: sArea,
      instructorLine: iLine,
      instructorArea: iArea,
    };
  }, [chartData, chartW, chartH, maxVal, pad.left, pad.top]);

  const monthLabels = useMemo(() => {
    const seen = new Set();
    return studentPts.filter((pt) => {
      const isMonthStart = pt.item.date.split(" ")[1] === "1";
      if (!isMonthStart || seen.has(pt.item.month)) return false;
      seen.add(pt.item.month);
      return true;
    });
  }, [studentPts]);

  const handlePointerMove = (e) => {
    const el = containerRef.current;
    if (!el || !studentPts.length) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < studentPts.length; i++) {
      const dist = Math.abs(studentPts[i].x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    setHoverIdx(bestIdx);
  };

  const activeStudent = hoverIdx !== null ? studentPts[hoverIdx] : null;
  const activeInstructor = hoverIdx !== null ? instructorPts[hoverIdx] : null;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {/* Header matching EvilCharts Growth Benchmark */}
      <div className="flex shrink-0 items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-500">
            Monthly Signups (Students &amp; Instructors)
          </span>
          <div className=" hidden lg:flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {totalStudents}
            </span>
            <span className=" text-xs font-semibold text-[#f0440a] sm:text-sm">
              {deltaPct >= 0 ? "+" : ""}
              {deltaPct.toFixed(1)}% vs last month
            </span>
          </div>
        </div>

        {/* Legend & Live/Sample Toggle */}
        <div className="flex items-start gap-3">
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

          <div className="hidden lg:flex flex-col items-end gap-1 pt-0.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <svg
              className="text-[#f0440a]"
              width="18"
              height="2"
              viewBox="0 0 18 2"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="1"
                x2="18"
                y2="1"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </svg>
            <span>Students ({totalStudents})</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <svg
              className="text-[#737677]"
              width="18"
              height="2"
              viewBox="0 0 18 2"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="1"
                x2="18"
                y2="1"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </svg>
            <span>Instructors ({totalInstructors})</span>
          </div>
          </div>
        </div>
      </div>

      {/* SVG Benchmark Area Chart */}
      <div
        ref={containerRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setHoverIdx(null)}
        className="relative mt-2 h-[200px] w-full flex-1 select-none lg:h-auto lg:min-h-0"
      >
        <svg
          width={size.width}
          height={size.height}
          className="block h-full w-full overflow-visible"
          role="img"
          aria-label="Month-wise student and instructor growth chart"
        >
          <defs>
            {/* Soft vertical gradient shade for Students (#f0440a) */}
            <linearGradient id={`shade-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0440a" stopOpacity="0.26" />
              <stop offset="65%" stopColor="#f0440a" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#f0440a" stopOpacity="0.01" />
            </linearGradient>

            {/* Soft vertical gradient shade for Instructors (#0ea5e9) */}
            <linearGradient id={`shade-inst-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#737677" stopOpacity="0.24" />
              <stop offset="65%" stopColor="#737677" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#737677" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Y-axis Grid Lines & Labels */}
          {yTicks.map((tick) => {
            const y = pad.top + chartH - (tick / maxVal) * chartH;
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
                  {tick}
                </text>
              </g>
            );
          })}

          {/* X-axis Month Labels */}
          {monthLabels.map((pt, i) => (
            <text
              key={`${pt.item.month}-${i}`}
              x={pt.x}
              y={pad.top + chartH + 18}
              textAnchor={
                i === 0
                  ? "start"
                  : i === monthLabels.length - 1
                    ? "end"
                    : "middle"
              }
              className="fill-slate-400 text-[10px] font-medium"
            >
              {pt.item.month}
            </text>
          ))}

          {/* Students Smooth Gradient Shade Fill */}
          {studentArea && (
            <path d={studentArea} fill={`url(#shade-${uid})`} />
          )}

          {/* Instructors Smooth Gradient Shade Fill */}
          {instructorArea && (
            <path d={instructorArea} fill={`url(#shade-inst-${uid})`} />
          )}

          {/* Instructors Solid Line */}
          {instructorLine && (
            <path
              d={instructorLine}
              fill="none"
              stroke="#737677"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}

          {/* Students Solid Accent Line */}
          {studentLine && (
            <path
              d={studentLine}
              fill="none"
              stroke="#f0440a"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}

          {/* Hover Crosshair & Active Dots */}
          {activeStudent && activeInstructor && (
            <g>
              <line
                x1={activeStudent.x}
                y1={pad.top}
                x2={activeStudent.x}
                y2={pad.top + chartH}
                stroke="currentColor"
                className="text-slate-300"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <circle
                cx={activeInstructor.x}
                cy={activeInstructor.y}
                r="4"
                fill="#737677"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle
                cx={activeStudent.x}
                cy={activeStudent.y}
                r="4.5"
                fill="#f0440a"
                stroke="#ffffff"
                strokeWidth="1.75"
              />
            </g>
          )}
        </svg>

        {/* Interactive Tooltip */}
        {activeStudent && (
          <div
            style={{
              left: `${Math.min(Math.max(activeStudent.x, 70), size.width - 140)}px`,
              top: `${Math.max(8, activeStudent.y - 68)}px`,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          >
            <p className="font-semibold text-slate-900">
              {activeStudent.item.date}
            </p>
            <div className="mt-1 space-y-0.5">
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-[#f0440a]" />
                  Students
                </span>
                <span className="font-bold text-slate-900">
                  {activeStudent.item.students}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-[#737677]" />
                  Instructors
                </span>
                <span className="font-bold text-slate-900">
                  {activeStudent.item.instructors}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserInstructorAreaGraph;
