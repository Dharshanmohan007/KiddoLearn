import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import FolderCard from "./FolderCard";

const PROFIT_BARS = [32, 54, 84, 48, 72, 46, 92, 62, 50, 74, 42, 60, 26, 40];
const CONVERSION_TICKS = 16;
const CONVERSION_FILLED = 12; // 75%

const DOT_ROWS = 4;
const DOT_COLS = 9;
const HIGHLIGHT_DOT_COORDS = new Set([
  "0-5",
  "0-8",
  "1-4",
  "2-2",
  "2-3",
  "2-6",
  "2-7",
  "3-4",
  "3-5",
]);

const ACTIVE_USER_SEGMENTS = [
  { id: "seg-75", label: "75%", widthPct: 47, patternPrefix: "vstripe" },
  { id: "seg-25", label: "25%", widthPct: 33, patternPrefix: "dstripe" },
  { id: "seg-10", label: "10%", widthPct: 20, patternPrefix: "dstripe-soft" },
];

export default function StackCards({
  className = "",
  onTotalProfitClick,
  onConversionRateClick,
  labels = {},
  values = {},
  segments = ACTIVE_USER_SEGMENTS,
  conversionFilledCount,
  barFillCount = 8,
  activeDotCount,
}) {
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

  const filledTicks =
    typeof conversionFilledCount === "number"
      ? Math.max(0, Math.min(CONVERSION_TICKS, conversionFilledCount))
      : CONVERSION_FILLED;

  const highlightedDots =
    typeof activeDotCount === "number"
      ? new Set(
          Array.from(HIGHLIGHT_DOT_COORDS).slice(
            0,
            Math.max(1, Math.min(HIGHLIGHT_DOT_COORDS.size, activeDotCount))
          )
        )
      : HIGHLIGHT_DOT_COORDS;

  return (
    <div
      ref={gridRef}
      className={`grid h-full w-full grid-cols-1 gap-2 sm:grid-cols-2 sm:grid-rows-2 ${className}`}
    >
        {/* Card 1 (Top-Left) */}
        <FolderCard shape="top-left" enableContour={isTwoCol}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-xs font-medium text-[#17191b] sm:text-[13px]">
              {labels.topLeft || "Total Course"}
            </h3>
            <button
              type="button"
              onClick={onTotalProfitClick}
              aria-label={`View ${labels.topLeft || "Total Course"}`}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f5f5f3] text-[#17191b] transition-colors hover:bg-[#f0440a] hover:text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>

          <div
            className={`mt-2 flex items-end justify-between gap-2 ${
              isTwoCol ? "mb-3" : ""
            }`}
          >
            <span className="text-xl font-bold leading-none tracking-tight text-[#17191b] xl:text-2xl">
              {values.topLeft ?? "63"}
            </span>

            {/* Miniature Vertical Bar Chart */}
            <div
              aria-hidden="true"
              className="flex h-8 items-end gap-[2.5px] xl:gap-[3px]"
            >
              {PROFIT_BARS.map((heightPct, idx) => {
                const isOrange = idx < barFillCount;
                return (
                  <span
                    key={idx}
                    style={{ height: `${heightPct}%` }}
                    className={`w-[3px] rounded-full xl:w-[3.5px] ${
                      isOrange
                        ? "bg-gradient-to-t from-[#f0440a] via-[#ff7650] to-[#ffe4d9]"
                        : "bg-slate-200/90"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </FolderCard>

        {/* Card 2 (Top-Right) */}
        <FolderCard shape="top-right" enableContour={isTwoCol}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-xs font-medium text-[#17191b] sm:text-[13px]">
              {labels.topRight || "Average Rating"}
            </h3>
            <button
              type="button"
              onClick={onConversionRateClick}
              aria-label={`View ${labels.topRight || "Average Rating"}`}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f5f5f3] text-[#17191b] transition-colors hover:bg-[#f0440a] hover:text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>

          <div className="mt-2 flex items-end justify-between gap-2">
            <span className="text-xl font-bold leading-none tracking-tight text-[#17191b] xl:text-2xl">
              {values.topRight ?? "75%"}
            </span>

            {/* Horizontal Segmented Tick Indicator (lifted above stepped right edge) */}
            <div
              aria-hidden="true"
              className={`flex h-7 items-end gap-[2.5px] xl:gap-[3px] ${
                isTwoCol ? "mb-3" : ""
              }`}
            >
              {Array.from({ length: CONVERSION_TICKS }).map((_, idx) => {
                const isOrange = idx < filledTicks;
                return (
                  <span
                    key={idx}
                    className={`h-5 w-[3px] rounded-full xl:h-6 xl:w-[3.5px] ${
                      isOrange
                        ? "bg-gradient-to-t from-[#f0440a] via-[#ff7650] to-[#ffd2bf]"
                        : "bg-slate-200/90"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </FolderCard>

        {/* Card 3 (Bottom-Left) */}
        <FolderCard
          shape="bottom-left"
          enableContour={isTwoCol}
          isBottomRow
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-xs font-medium text-[#17191b] sm:text-[13px]">
              {labels.bottomLeft || "Active Users"}
            </h3>
          </div>

          <div className="mt-1.5 flex items-end justify-between gap-2.5">
            <span className="text-xl font-bold leading-none tracking-tight text-[#17191b] xl:text-2xl">
              {values.bottomLeft ?? "150"}
            </span>

            {/* Segmented Striped Progress Blocks */}
            <div className="flex min-w-0 flex-1 max-w-[175px] items-end gap-[3px]">
              <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                  <pattern
                    id={`vstripe-${uid}`}
                    width="3"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="1.35" height="6" fill="#f0440a" fillOpacity="0.7" />
                  </pattern>
                  <pattern
                    id={`dstripe-${uid}`}
                    width="4"
                    height="4"
                    patternTransform="rotate(45)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="1.5" height="4" fill="#ff7650" fillOpacity="0.72" />
                  </pattern>
                  <pattern
                    id={`dstripe-soft-${uid}`}
                    width="4"
                    height="4"
                    patternTransform="rotate(45)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="1.4" height="4" fill="#ffa184" fillOpacity="0.7" />
                  </pattern>
                </defs>
              </svg>

              {segments.map((seg) => (
                <div
                  key={seg.id}
                  style={{ width: `${seg.widthPct}%` }}
                  className="flex min-w-[24px] flex-col"
                >
                  <div className="mb-0.5 flex items-end border-l border-slate-300/90 pl-1 pb-1.5">
                    <span className="text-[9px] font-bold leading-none text-[#17191b]">
                      {seg.label}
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
                      fill={`url(#${seg.patternPrefix}-${uid})`}
                    />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </FolderCard>

        {/* Card 4 (Bottom-Right) */}
        <FolderCard
          shape="bottom-right"
          enableContour={isTwoCol}
          isBottomRow
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-xs font-medium text-[#17191b] sm:text-[13px]">
              {labels.bottomRight || "Revenue"}
            </h3>
          </div>

          <div className="mt-1.5 flex items-end justify-between gap-2">
            <span className="text-xl font-bold leading-none tracking-tight text-[#17191b] xl:text-2xl">
              {values.bottomRight ?? "$80k"}
            </span>

            {/* Decorative Orange & Light-Gray Dot Matrix Chart */}
            <div
              aria-hidden="true"
              className="grid grid-cols-9 gap-1 xl:gap-1.5"
            >
              {Array.from({ length: DOT_ROWS }).map((_, rIdx) =>
                Array.from({ length: DOT_COLS }).map((__, cIdx) => {
                  const key = `${rIdx}-${cIdx}`;
                  const isHighlighted = highlightedDots.has(key);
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
                          : isHighlighted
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
