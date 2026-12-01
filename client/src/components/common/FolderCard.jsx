import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

const STEP_DY = 18;
const CORNER_R = 16;
const RAMP_DX = 22;

/**
 * Builds the interlocking folder contour path for a 2x2 grid card.
 * `inset = 0` gives the exact CSS clip-path region; `inset = 0.5` centers a
 * 1px SVG stroke inside the outer boundary cleanly.
 */
function buildFolderContourPath(w, h, shape, inset = 0) {
  if (w < 60 || h < 50) return "";
  const s = inset;
  const r = CORNER_R - s;
  const dy = STEP_DY;
  const dx = RAMP_DX;
  const lowW = Math.min(78, Math.max(44, Math.round(w * 0.23)));

  switch (shape) {
    case "top-left":
      return [
        `M ${s + r} ${s}`,
        `L ${w - s - r} ${s} Q ${w - s} ${s} ${w - s} ${s + r}`,
        `L ${w - s} ${h - s - r} Q ${w - s} ${h - s} ${w - s - r} ${h - s}`,
        `L ${w - lowW + 8} ${h - s}`,
        `Q ${w - lowW} ${h - s} ${w - lowW - 6} ${h - s - 5}`,
        `L ${w - lowW - dx + 6} ${h - dy - s + 5}`,
        `Q ${w - lowW - dx} ${h - dy - s} ${w - lowW - dx - 8} ${h - dy - s}`,
        `L ${s + r} ${h - dy - s} Q ${s} ${h - dy - s} ${s} ${h - dy - s - r}`,
        `L ${s} ${s + r} Q ${s} ${s} ${s + r} ${s} Z`,
      ].join(" ");

    case "top-right":
      return [
        `M ${s + r} ${s}`,
        `L ${w - s - r} ${s} Q ${w - s} ${s} ${w - s} ${s + r}`,
        `L ${w - s} ${h - dy - s - r} Q ${w - s} ${h - dy - s} ${w - s - r} ${h - dy - s}`,
        `L ${lowW + dx + 8} ${h - dy - s}`,
        `Q ${lowW + dx} ${h - dy - s} ${lowW + dx - 6} ${h - dy - s + 5}`,
        `L ${lowW + 6} ${h - s - 5}`,
        `Q ${lowW} ${h - s} ${lowW - 8} ${h - s}`,
        `L ${s + r} ${h - s} Q ${s} ${h - s} ${s} ${h - s - r}`,
        `L ${s} ${s + r} Q ${s} ${s} ${s + r} ${s} Z`,
      ].join(" ");

    case "bottom-left": {
      const boxH = h + dy;
      return [
        `M ${s + r} ${s}`,
        `L ${w - lowW - dx - 8} ${s}`,
        `Q ${w - lowW - dx} ${s} ${w - lowW - dx + 6} ${s + 5}`,
        `L ${w - lowW - 6} ${dy + s - 5}`,
        `Q ${w - lowW} ${dy + s} ${w - lowW + 8} ${dy + s}`,
        `L ${w - s - r} ${dy + s} Q ${w - s} ${dy + s} ${w - s} ${dy + s + r}`,
        `L ${w - s} ${boxH - s - r} Q ${w - s} ${boxH - s} ${w - s - r} ${boxH - s}`,
        `L ${s + r} ${boxH - s} Q ${s} ${boxH - s} ${s} ${boxH - s - r}`,
        `L ${s} ${s + r} Q ${s} ${s} ${s + r} ${s} Z`,
      ].join(" ");
    }

    case "bottom-right": {
      const boxH = h + dy;
      return [
        `M ${s + r} ${dy + s}`,
        `L ${lowW - 8} ${dy + s}`,
        `Q ${lowW} ${dy + s} ${lowW + 6} ${dy + s - 5}`,
        `L ${lowW + dx - 6} ${s + 5}`,
        `Q ${lowW + dx} ${s} ${lowW + dx + 8} ${s}`,
        `L ${w - s - r} ${s} Q ${w - s} ${s} ${w - s} ${s + r}`,
        `L ${w - s} ${boxH - s - r} Q ${w - s} ${boxH - s} ${w - s - r} ${boxH - s}`,
        `L ${s + r} ${boxH - s} Q ${s} ${boxH - s} ${s} ${boxH - s - r}`,
        `L ${s} ${dy + s + r} Q ${s} ${dy + s} ${s + r} ${dy + s} Z`,
      ].join(" ");
    }

    default:
      return "";
  }
}

/**
 * Interlocking folder-shaped card using CSS clip-path for the card surface,
 * an SVG contour outline for the slate-200 border, and neutral shadow matching
 * CourseStatus.
 */
export default function FolderCard({
  shape,
  enableContour,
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
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const contours = useMemo(() => {
    if (!enableContour || !box.width || !box.height) return null;
    const fill = buildFolderContourPath(box.width, box.height, shape, 0);
    const stroke = buildFolderContourPath(box.width, box.height, shape, 0.5);
    return fill && stroke ? { fill, stroke } : null;
  }, [enableContour, box.width, box.height, shape]);

  const shapeBoxHeight =
    enableContour && isBottomRow ? box.height + STEP_DY : box.height;

  const shapeLayerClass =
    enableContour && isBottomRow
      ? "pointer-events-none absolute inset-x-0 bottom-0 -top-[18px]"
      : "pointer-events-none absolute inset-0";

  const surface = (
    <>
      {contours ? (
        <div
          aria-hidden="true"
          className={shapeLayerClass}
          style={{
            filter:
              "drop-shadow(0 1px 2px rgb(0 0 0 / 0.08)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.04))",
          }}
        >
          <div
            className="h-full w-full bg-white"
            style={{ clipPath: `path('${contours.fill}')` }}
          />
          <svg
            viewBox={`0 0 ${box.width} ${shapeBoxHeight}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d={contours.stroke}
              fill="none"
              stroke="var(--color-slate-200, #e2e8f0)"
              strokeWidth="1"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border border-slate-200 bg-white shadow-sm"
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
