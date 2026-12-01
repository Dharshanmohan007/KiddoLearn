import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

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

const STEP_DY = 18;
const CORNER_R = 14;
const RAMP_DX = 22;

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

function buildCardShapePath(w, h, shape) {
  if (w < 60 || h < 50) return "";
  const r = CORNER_R;
  const dy = STEP_DY;
  const dx = RAMP_DX;
  const lowW = Math.min(78, Math.max(44, Math.round(w * 0.23)));

  switch (shape) {
    case "top-left":
      return [
        `M ${r} 0`,
        `L ${w - r} 0 Q ${w} 0 ${w} ${r}`,
        `L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h}`,
        `L ${w - lowW + 8} ${h}`,
        `Q ${w - lowW} ${h} ${w - lowW - 6} ${h - 5}`,
        `L ${w - lowW - dx + 6} ${h - dy + 5}`,
        `Q ${w - lowW - dx} ${h - dy} ${w - lowW - dx - 8} ${h - dy}`,
        `L ${r} ${h - dy} Q 0 ${h - dy} 0 ${h - dy - r}`,
        `L 0 ${r} Q 0 0 ${r} 0 Z`,
      ].join(" ");

    case "top-right":
      return [
        `M ${r} 0`,
        `L ${w - r} 0 Q ${w} 0 ${w} ${r}`,
        `L ${w} ${h - dy - r} Q ${w} ${h - dy} ${w - r} ${h - dy}`,
        `L ${lowW + dx + 8} ${h - dy}`,
        `Q ${lowW + dx} ${h - dy} ${lowW + dx - 6} ${h - dy + 5}`,
        `L ${lowW + 6} ${h - 5}`,
        `Q ${lowW} ${h} ${lowW - 8} ${h}`,
        `L ${r} ${h} Q 0 ${h} 0 ${h - r}`,
        `L 0 ${r} Q 0 0 ${r} 0 Z`,
      ].join(" ");

    case "bottom-left": {
      const boxH = h + dy;
      return [
        `M ${r} 0`,
        `L ${w - lowW - dx - 8} 0`,
        `Q ${w - lowW - dx} 0 ${w - lowW - dx + 6} 5`,
        `L ${w - lowW - 6} ${dy - 5}`,
        `Q ${w - lowW} ${dy} ${w - lowW + 8} ${dy}`,
        `L ${w - r} ${dy} Q ${w} ${dy} ${w} ${dy + r}`,
        `L ${w} ${boxH - r} Q ${w} ${boxH} ${w - r} ${boxH}`,
        `L ${r} ${boxH} Q 0 ${boxH} 0 ${boxH - r}`,
        `L 0 ${r} Q 0 0 ${r} 0 Z`,
      ].join(" ");
    }

    case "bottom-right": {
      const boxH = h + dy;
      return [
        `M ${r} ${dy}`,
        `L ${lowW - 8} ${dy}`,
        `Q ${lowW} ${dy} ${lowW + 6} ${dy - 5}`,
        `L ${lowW + dx - 6} 5`,
        `Q ${lowW + dx} 0 ${lowW + dx + 8} 0`,
        `L ${w - r} 0 Q ${w} 0 ${w} ${r}`,
        `L ${w} ${boxH - r} Q ${w} ${boxH} ${w - r} ${boxH}`,
        `L ${r} ${boxH} Q 0 ${boxH} 0 ${boxH - r}`,
        `L 0 ${dy + r} Q 0 ${dy} ${r} ${dy} Z`,
      ].join(" ");
    }

    default:
      return "";
  }
}

function InterlockingCard({
  shape,
  enableShape,
  isBottomRow = false,
  className = "",
  to,
  children,
}) {
  const cardRef = useRef(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBox({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const path = useMemo(() => {
    if (!enableShape || !box.width || !box.height) return "";
    return buildCardShapePath(box.width, box.height, shape);
  }, [enableShape, box.width, box.height, shape]);

  const shapeLayerClass =
    enableShape && isBottomRow
      ? "pointer-events-none absolute inset-x-0 bottom-0 -top-[18px]"
      : "pointer-events-none absolute inset-0";

  const surface = (
    <>
      {path ? (
        <div
          aria-hidden="true"
          className={shapeLayerClass}
          style={{ filter: "drop-shadow(0 1px 3px rgba(15, 23, 42, 0.06))" }}
        >
          <div
            className="h-full w-full bg-white"
            style={{ clipPath: `path('${path}')` }}
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[14px] bg-white shadow-xs"
        />
      )}

      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </>
  );

  const baseClass = `group/card relative block h-full p-3 ${className}`;

  if (to) {
    return (
      <Link ref={cardRef} to={to} className={baseClass}>
        {surface}
      </Link>
    );
  }

  return (
    <div ref={cardRef} className={baseClass}>
      {surface}
    </div>
  );
}

export default function InstructorStatsStack({ stats, courses = [] }) {
  const uid = useId().replace(/:/g, "");
  const gridRef = useRef(null);
  const [isTwoCol, setIsTwoCol] = useState(true);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const updateCols = () => {
      setIsTwoCol(el.getBoundingClientRect().width >= 340);
    };
    updateCols();
    const ro = new ResizeObserver(updateCols);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ratingScore = Number(stats?.avgRating ?? 4.8);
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
      Math.min(ACTIVE_DOT_ORDER.length, Number(stats?.totalVideos ?? 16))
    );
    return new Set(
      ACTIVE_DOT_ORDER.slice(0, count).map(([r, c]) => `${r}-${c}`)
    );
  }, [stats?.totalVideos]);

  return (
    <div className="h-full w-full">
      <div
        ref={gridRef}
        className="grid h-full grid-cols-1 gap-2 sm:grid-cols-2 sm:grid-rows-2"
      >
        {/* Top-Left: Students Enrolled */}
        <InterlockingCard shape="top-left" enableShape={isTwoCol}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Students Enrolled
            </span>
            <Link
              to="/admin/user-management"
              aria-label="View enrolled students"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-[#f0440a] hover:text-white"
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
              {formatCompactCount(stats?.totalEnrolled ?? 385)}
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
        </InterlockingCard>

        {/* Top-Right: Average Rating */}
        <InterlockingCard shape="top-right" enableShape={isTwoCol}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Average Rating
            </span>
            <Link
              to="/admin/courses"
              aria-label="View course ratings"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-[#f0440a] hover:text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </Link>
          </div>

          <div className="mt-2 flex items-end justify-between gap-2">
            <span className="headfont text-xl font-bold leading-none tracking-tight text-slate-900 xl:text-2xl">
              {stats?.avgRating ?? "4.8"}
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
        </InterlockingCard>

        {/* Bottom-Left: Published Courses */}
        <InterlockingCard
          shape="bottom-left"
          enableShape={isTwoCol}
          isBottomRow
          to="/admin/courses"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Published Courses
            </span>
          </div>

          <div className="mt-1.5 flex items-end justify-between gap-2.5">
            <span className="headfont text-xl font-bold leading-none tracking-tight text-slate-900 xl:text-2xl">
              {stats?.publishedCount ?? 68}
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
                    className="h-6 w-full rounded-md bg-indigo-50/70"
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
        </InterlockingCard>

        {/* Bottom-Right: Uploaded Videos */}
        <InterlockingCard
          shape="bottom-right"
          enableShape={isTwoCol}
          isBottomRow
          to="/admin/courses"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-700">
              Uploaded Videos
            </span>
          </div>

          <div className="mt-1.5 flex items-end justify-between gap-2">
            <span className="headfont text-xl font-bold leading-none tracking-tight text-slate-900 xl:text-2xl">
              {stats?.totalVideos ?? 24}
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
        </InterlockingCard>
      </div>
    </div>
  );
}