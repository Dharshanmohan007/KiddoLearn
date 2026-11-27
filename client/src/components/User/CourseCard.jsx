import { useId } from "react";
import { ArrowUpRight, Bookmark, Star } from "lucide-react";

export const CourseCard = ({
  course,
  isSaved = false,
  onToggleSave,
  onExplore,
}) => {
  const circleId = useId();
  const {
    gradeLabel,
    image,
    rating,
    reviewCount,
    title,
    description,
    fee,
    instructor,
  } = course;

  const instructorInitials = (instructor?.name || "IN")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="group flex flex-col justify-between rounded-[24px] border border-slate-100 bg-white p-3.5 shadow-xs transition-shadow duration-200 hover:shadow-md">
      <div>
        {/* Course Cover Image */}
        <div className="relative overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={image}
            alt={title}
            className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {/* Top-left Grade Badge */}
          {gradeLabel && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-[#22252A]/85 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-white backdrop-blur-xs">
              {gradeLabel}
            </span>
          )}

          {/* Top-right Save Icon Button */}
          <button
            type="button"
            onClick={() => onToggleSave?.(course)}
            aria-label={isSaved ? `Unsave ${title}` : `Save ${title}`}
            aria-pressed={isSaved}
            className="absolute right-2.5 top-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm transition-all hover:scale-105 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#f0440a]/30"
          >
            <Bookmark
              className={`h-4 w-4 transition-colors ${
                isSaved ? "fill-[#f0440a] text-[#f0440a]" : "text-slate-700"
              }`}
              strokeWidth={2}
            />
          </button>
        </div>

        {/* Rating Row */}
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span className="font-bold text-slate-900">{rating.toFixed(1)}</span>
          <div
            className="flex items-center gap-0.5"
            aria-label={`Rated ${rating} out of 5`}
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                className={`h-3.5 w-3.5 ${
                  index < Math.round(rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-200"
                }`}
              />
            ))}
          </div>
          <span className="text-slate-400">
            ({reviewCount.toLocaleString("en-IN")})
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900">
          {title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>

      <div className="mt-4">
        {/* Bottom Fee + Slow-Motion Rotating Explore & Join Button */}
        <div className="relative flex items-center justify-between rounded-2xl bg-[#F7F8FA] px-4 py-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Course Fee
            </p>
            <p className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900">
              ₹{fee.toLocaleString("en-IN")}
            </p>
          </div>

          {/* Circular Rotating Badge Button */}
          <button
            type="button"
            onClick={() => onExplore?.(course)}
            aria-label={`Explore course and join now: ${title}`}
            className="group/btn relative -my-2 -mr-2 flex h-[68px] w-[68px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-white shadow-xs transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#f0440a]/30"
          >
            {/* Slow-Motion Rotating Circular Label */}
            <svg
              viewBox="0 0 100 100"
              className="animate-spin-slow h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <path
                  id={circleId}
                  d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                />
              </defs>
              <text className="fill-slate-700 text-[8.4px] font-bold uppercase tracking-[0.17em]">
                <textPath href={`#${circleId}`} startOffset="0%">
                  EXPLORE COURSE • JOIN NOW •
                </textPath>
              </text>
            </svg>

            {/* Center Orange Action Circle */}
            <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-[#f0440a] text-white shadow-md shadow-[#f0440a]/30 transition-colors group-hover/btn:bg-[#cf3607]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </button>
        </div>

        {/* Instructor Profile, Name & Designation */}
        {instructor && (
          <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-3">
            {instructor.avatar ? (
              <img
                src={instructor.avatar}
                alt={instructor.name}
                className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-[#f0440a]">
                {instructorInitials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight text-slate-900">
                {instructor.name}
              </p>
              <p className="mt-0.5 truncate text-xs leading-tight text-slate-500">
                {instructor.designation}
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default CourseCard;
