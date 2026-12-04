import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import FolderCard from "../common/FolderCard";

const EQUALIZER_BARS = [
  36, 62, 86, 52, 74, 46, 94, 66, 82, 54, 70, 42, 58, 28,
];

const DOT_ROWS = 4;
const DOT_COLS = 9;

const ACTIVE_DOT_ORDER = [
  [0, 5],
  [0, 8],
  [1, 4],
  [2, 2],
  [2, 3],
  [2, 6],
  [2, 7],
  [3, 4],
  [3, 5],
  [1, 6],
  [3, 3],
  [1, 3],
  [0, 4],
  [2, 8],
  [1, 7],
  [3, 6],
  [1, 5],
  [0, 6],
  [2, 4],
  [3, 7],
  [2, 1],
  [1, 2],
  [3, 2],
];

function formatCompactCount(val) {
  const num = Number(val) || 0;
  if (num >= 100000) {
    return `${(num / 100000).toFixed(1).replace(/\.0$/, "")}L`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return num.toLocaleString("en-IN");
}

export default function InstructorStatsStack({ stats, courses = [] }) {
  const uid = useId().replace(/:/g, "");
  const gridRef = useRef(null);
  const [isTwoCol, setIsTwoCol] = useState(true);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const updateCols = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) {
        setIsTwoCol(width >= 340);
      }
    };
    updateCols();
    const ro = new ResizeObserver(updateCols);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ratingScore = Number(stats?.avgRating) || 0;
  const ratingTicksTotal = 16;
  const filledRatingTicks = Math.max(
    1,
    Math.min(ratingTicksTotal, Math.round((ratingScore / 5) * ratingTicksTotal))
  );

  const segments = useMemo(() => {
    const total = Math.max(1, courses.length);
    const foundation = courses.filter((c) => (c.maxGrade ?? 12) <= 8).length;
    const secondary = courses.filter(
      (c) => (c.minGrade ?? 1) <= 10 && (c.maxGrade ?? 12) >= 9
    ).length;
    const senior = Math.max(0, total - foundation - secondary);

    let p1 = Math.round((foundation / total) * 100);
    let p2 = Math.round((secondary / total) * 100);
    let p3 = Math.max(0, 100 - p1 - p2);

    if (p1 === 0 || p2 === 0 || p3 === 0) {
      p1 = 50;
      p2 = 30;
      p3 = 20;
      if (senior > 0 && foundation === 0) {
        p1 = 55;
        p2 = 30;
        p3 = 15;
      }
    }

    return [
      { id: "s1", pct: p1, patternId: `vstripe-${uid}` },
      { id: "s2", pct: p2, patternId: `dstripe-${uid}` },
      { id: "s3", pct: p3, patternId: `dstripe-soft-${uid}` },
    ];
  }, [courses, uid]);

  const activeDotsSet = useMemo(() => {
    const count = Math.max(
      6,
      Math.min(ACTIVE_DOT_ORDER.length, Number(stats?.totalVideos) || 10)
    );
    return new Set(
      ACTIVE_DOT_ORDER.slice(0, count).map(([r, c]) => `${r}-${c}`)
    );
  }, [stats?.totalVideos]);

  return (
    <div
      ref={gridRef}
      className="grid h-full w-full grid-cols-1 gap-2 sm:grid-cols-2 sm:grid-rows-2"
    >
      {/* Top-Left: Students Enrolled */}
      <FolderCard shape="top-left" enableContour={isTwoCol}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Students Enrolled
            </span>
            <Link
              to="/instructor/courses"
              aria-label="View enrolled courses"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f5f5f3] text-slate-600 transition-colors hover:bg-[#f0440a] hover:text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </Link>
          </div>

          <div
            className={`mt-2 flex items-end justify-between gap-2 ${
              isTwoCol ? "mb-3" : ""
            }`}
          >
            <span className="headfont text-xl font-bold leading-none tracking-tight text-slate-900 xl:text-2xl">
              {formatCompactCount(stats?.totalEnrolled)}
            </span>

            <div
              aria-hidden="true"
              className="flex h-8 items-end gap-[2.5px] xl:gap-[3px]"
            >
              {EQUALIZER_BARS.map((heightPct, idx) => {
                const isFilled = idx < 9;
                return (
                  <span
                    key={idx}
                    style={{ height: `${heightPct}%` }}
                    className={`w-[3px] rounded-full xl:w-[3.5px] ${
                      isFilled
                        ? "bg-gradient-to-t from-[#f0440a] via-[#ff7650] to-[#ffe4d9]"
                        : "bg-slate-200/90"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </FolderCard>

        {/* Top-Right: Average Rating */}
        <FolderCard shape="top-right" enableContour={isTwoCol}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Average Rating
            </span>
            <Link
              to="/instructor/courses"
              aria-label="View course ratings"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f5f5f3] text-slate-600 transition-colors hover:bg-[#f0440a] hover:text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </Link>
          </div>

          <div className="mt-2 flex items-end justify-between gap-2">
            <span className="headfont text-xl font-bold leading-none tracking-tight text-slate-900 xl:text-2xl">
              {stats?.avgRating || "0.0"}
            </span>

            <div
              aria-hidden="true"
              className={`flex h-7 items-end gap-[2.5px] xl:gap-[3px] ${
                isTwoCol ? "mb-3" : ""
              }`}
            >
              {Array.from({ length: ratingTicksTotal }).map((_, idx) => {
                const isFilled = idx < filledRatingTicks;
                return (
                  <span
                    key={idx}
                    className={`h-5 w-[3px] rounded-full xl:h-6 xl:w-[3.5px] ${
                      isFilled
                        ? "bg-gradient-to-t from-[#f0440a] via-[#ff7650] to-[#ffd2bf]"
                        : "bg-slate-200/90"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </FolderCard>

        {/* Bottom-Left: Published Courses */}
        <FolderCard
          shape="bottom-left"
          enableContour={isTwoCol}
          isBottomRow
          to="/instructor/courses"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Published Courses
            </span>
          </div>

          <div className="mt-1.5 flex items-end justify-between gap-2.5">
            <span className="headfont text-xl font-bold leading-none tracking-tight text-slate-900 xl:text-2xl">
              {stats?.publishedCount ?? 0}
            </span>

            <div className="flex min-w-0 flex-1 max-w-[168px] items-end gap-[3px]">
              <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                  <pattern
                    id={`vstripe-${uid}`}
                    width="3"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="1.4" height="6" fill="#f0440a" fillOpacity="0.7" />
                  </pattern>
                  <pattern
                    id={`dstripe-${uid}`}
                    width="4"
                    height="4"
                    patternTransform="rotate(45)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="1.6" height="4" fill="#ff7650" fillOpacity="0.72" />
                  </pattern>
                  <pattern
                    id={`dstripe-soft-${uid}`}
                    width="4"
                    height="4"
                    patternTransform="rotate(45)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="1.5" height="4" fill="#ffa184" fillOpacity="0.7" />
                  </pattern>
                </defs>
              </svg>

              {segments.map((seg) => (
                <div
                  key={seg.id}
                  style={{ width: `${seg.pct}%` }}
                  className="flex min-w-[24px] flex-col"
                >
                  <div className="mb-0.5 flex items-end gap-1 border-l border-slate-300 pl-1 pb-1.5">
                    <span className="text-[9px] font-bold leading-none text-slate-700">
                      {seg.pct}%
                    </span>
                  </div>
                  <svg
                    className="h-6 w-full rounded-md bg-[#fff2ed]/80"
                    aria-hidden="true"
                  >
                    <rect
                      width="100%"
                      height="100%"
                      rx="5"
                      fill={`url(#${seg.patternId})`}
                    />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </FolderCard>

        {/* Bottom-Right: Uploaded Videos */}
        <FolderCard
          shape="bottom-right"
          enableContour={isTwoCol}
          isBottomRow
          to="/instructor/manage"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Uploaded Videos
            </span>
          </div>

          <div className="mt-1.5 flex items-end justify-between gap-2">
            <span className="headfont text-xl font-bold leading-none tracking-tight text-slate-900 xl:text-2xl">
              {stats?.totalVideos ?? 0}
            </span>

            <div
              aria-hidden="true"
              className="grid grid-cols-9 gap-1 xl:gap-1.5"
            >
              {Array.from({ length: DOT_ROWS }).map((_, rIdx) =>
                Array.from({ length: DOT_COLS }).map((__, cIdx) => {
                  const key = `${rIdx}-${cIdx}`;
                  const isActive = activeDotsSet.has(key);
                  const isEmptyCorner =
                    (rIdx === 0 && cIdx < 4) ||
                    (rIdx === 1 && cIdx < 2) ||
                    (rIdx === 2 && cIdx === 0);
                  return (
                    <span
                      key={key}
                      className={`h-1.5 w-1.5 rounded-full xl:h-2 xl:w-2 ${
                        isEmptyCorner
                          ? "bg-transparent"
                          : isActive
                          ? "bg-[#f0440a]"
                          : "bg-slate-200/85"
                      }`}
                    />
                  );
                })
              )}
            </div>
          </div>
        </FolderCard>
    </div>
  );
}
