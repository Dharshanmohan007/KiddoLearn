import { useId, useState } from "react";
import { ArrowUpRight, Bookmark, Clock, MessageSquare, Star, Users } from "lucide-react";

const CUTOUT_FILLET = {
  background:
    "radial-gradient(circle 18px at 0 0, transparent 17.5px, var(--app-surface, #ffffff) 18px)",
};

const APPROVAL_BADGE_STYLES = {
  approved: "bg-emerald-100/95 text-emerald-700",
  pending: "bg-amber-100/95 text-amber-800",
  rejected: "bg-red-100/95 text-red-700",
  draft: "bg-slate-200/95 text-slate-700",
};

const formatEnrolledCount = (count) => {
  if (typeof count !== "number") return "0";
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return count.toLocaleString("en-IN");
};

export const CourseCard = ({
  course,
  isSaved = false,
  onToggleSave,
  onExplore,
  learningInfo = null,
  showApprovalStatus = false,
}) => {
  const circleId = useId();
  const [imgError, setImgError] = useState(false);
  const {
    gradeLabel,
    board,
    duration,
    image,
    rating,
    reviewCount,
    enrolledCount,
    title,
    description,
    fee,
    originalFee,
    instructor,
  } = course;

  const enrolledValue =
    typeof enrolledCount === "number" ? enrolledCount : reviewCount;

  const handleOpenDetails = () => {
    onExplore?.(course);
  };

  const progress = learningInfo?.progress;
  const isPurchased = Boolean(learningInfo?.isPurchased);
  const rawStatus = String(
    course?.approvalStatus || course?.status || "approved"
  ).toLowerCase();
  const normalizedApprovalStatus =
    rawStatus === "published" ? "approved" : rawStatus;
  const approvalBadgeClass =
    APPROVAL_BADGE_STYLES[normalizedApprovalStatus] ||
    APPROVAL_BADGE_STYLES.approved;

  return (
    <article
      onClick={handleOpenDetails}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpenDetails();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View course details for ${title}`}
      className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] p-4 text-left transition-transform duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#ff5a2a]/40"
    >
      <div>
        {/* Course Cover Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
          {!imgError && image ? (
            <img
              src={image}
              alt={title}
              onError={() => setImgError(true)}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0a0605] to-[#ff5a2a]/70 text-xs font-semibold text-white">
              {gradeLabel}
            </div>
          )}

          {/* Top-left Grade & Board Badges */}
          {(gradeLabel || board) && (
            <div className="absolute left-2.5 top-2.5 flex max-w-[58%] flex-wrap items-center gap-1">
              {gradeLabel && (
                <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#0a0605] shadow-xs">
                  {gradeLabel}
                </span>
              )}
              {board && (
                <span className="rounded-full bg-[#0a0605]/80 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-xs">
                  {board}
                </span>
              )}
            </div>
          )}

          {/* Top-right Access Status Pill (My Learning) OR Approval Status Tag (Instructor) OR Save Button (Catalog) */}
          {learningInfo ? (
            <span
              className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs backdrop-blur-xs ${
                isPurchased
                  ? "bg-emerald-100/95 text-emerald-800"
                  : "bg-indigo-50/95 text-[#f0440a]"
              }`}
            >
              {learningInfo.accessLabel || (isPurchased ? "Full Course" : "Watched")}
            </span>
          ) : showApprovalStatus ? (
            <span
              className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs backdrop-blur-xs ${approvalBadgeClass}`}
            >
              {normalizedApprovalStatus}
            </span>
          ) : (
            onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(course);
                }}
                aria-label={isSaved ? `Unsave ${title}` : `Save ${title}`}
                aria-pressed={isSaved}
                className="absolute right-2.5 top-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-xs transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#ff5a2a]/40"
              >
                <Bookmark
                  className={`h-3.5 w-3.5 transition-colors ${
                    isSaved ? "fill-[#ff5a2a] text-[#ff5a2a]" : "text-slate-700"
                  }`}
                  strokeWidth={2}
                />
              </button>
            )
          )}

          {/* Bottom-right Course Duration Pill inside Image */}
          {duration && (
            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs backdrop-blur-xs">
              <Clock className="h-3 w-3 shrink-0" />
              {duration}
            </span>
          )}
        </div>

        {/* Rating Row + Completion % (My Learning) OR Enrolled Count (Catalog) */}
        <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-1">
            <span className="font-semibold text-slate-900">
              {rating.toFixed(1)}
            </span>
            <div
              className="flex items-center gap-0.5"
              aria-label={`Rated ${rating} out of 5`}
            >
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={`h-3 w-3 ${
                    index < Math.round(rating)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-slate-200 text-slate-200"
                  }`}
                />
              ))}
            </div>
            <span className="truncate text-[11px] text-slate-500">
              ({reviewCount.toLocaleString("en-IN")})
            </span>
          </div>

          {learningInfo ? (
            <span className="shrink-0 text-[11px] font-bold text-[#f0440a]">
              {progress?.percentage ?? 0}% completed
            </span>
          ) : (
            <span
              title={`${enrolledValue.toLocaleString("en-IN")} students enrolled`}
              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-600"
            >
              <Users className="h-3 w-3 text-[#f0440a]" />
              <span>{formatEnrolledCount(enrolledValue)}</span>
              <span className="hidden 2xl:inline font-medium text-slate-500">
                enrolled
              </span>
            </span>
          )}
        </div>

        {/* Orange Progress Bar (My Learning Card matching Image 1) */}
        {learningInfo && (
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
            <div
              style={{ width: `${progress?.percentage ?? 0}%` }}
              className={`h-full rounded-full transition-all duration-300 ${
                progress?.isCompleted
                  ? "bg-emerald-500"
                  : "bg-gradient-to-r from-[#f0440a] to-[#ff7650]"
              }`}
            />
          </div>
        )}

        {/* Single-line Truncated Heading & Subheading */}
        <h3 className="mt-2 truncate text-[15px] font-semibold leading-snug text-slate-900 xl:text-base">
          {title}
        </h3>
        <p className="mt-1 truncate text-xs leading-relaxed text-slate-600">
          {description}
        </p>

        {/* Instructor By-line matching My Learning Card Image 1 */}
        {learningInfo && instructor?.name && (
          <p className="mt-2 truncate text-xs font-medium text-slate-600">
            By {instructor.name}
          </p>
        )}

        {/* Author Details: Profile Image, Name & Designation */}
        {/* {instructor && (
          <div className="mt-3 flex items-center gap-2.5 border-t border-slate-200/75 pt-3">
            {instructor.avatar ? (
              <img
                src={instructor.avatar}
                alt={instructor.name}
                className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-[#f0440a]">
                {instructorInitials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-bold leading-tight text-slate-900">
                {instructor.name}
              </p>
              <p className="mt-0.5 truncate text-[11px] leading-tight text-slate-500">
                {instructor.designation}
              </p>
            </div>
          </div>
        )} */}
      </div>

      {/* Bottom Course Amount or Watched Summary (next to rotating button) */}
      <div className="mt-3.5 flex items-end justify-between pb-1 pr-20">
        {learningInfo ? (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {isPurchased ? "Amount Paid" : "Watched Progress"}
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
              {isPurchased ? (
                <span className="text-lg font-extrabold tracking-tight text-slate-900 xl:text-xl">
                  ₹
                  {Number(
                    learningInfo.amountPaid !== undefined
                      ? learningInfo.amountPaid
                      : fee
                  ).toLocaleString("en-IN")}
                </span>
              ) : (
                <span className="text-sm font-bold text-slate-900">
                  {progress?.watchedCount ?? 0}/{progress?.totalCount ?? 0}{" "}
                  lessons
                </span>
              )}
            </div>
            {isPurchased &&
              progress?.isCompleted &&
              Number(progress?.percentage || 0) >= 100 &&
              typeof learningInfo.onGiveFeedback === "function" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    learningInfo.onGiveFeedback(course);
                  }}
                  className={`mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    learningInfo.myFeedback
                      ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80"
                      : "bg-[#fff6f2] text-[#f0440a] ring-1 ring-[#f0440a]/25 hover:bg-[#f0440a] hover:text-white"
                  }`}
                >
                  <MessageSquare className="h-3 w-3 shrink-0" />
                  <span>
                    {learningInfo.myFeedback
                      ? `Feedback (${learningInfo.myFeedback.rating}/5)`
                      : "Give Feedback"}
                  </span>
                </button>
              )}
          </div>
        ) : (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Course Fee
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
              {Number(originalFee) > Number(fee || 0) && (
                <span className="text-xs font-medium text-slate-400 line-through">
                  ₹{Number(originalFee).toLocaleString("en-IN")}
                </span>
              )}
              <span className="text-lg font-bold tracking-tight text-slate-900 xl:text-xl">
                {Number(fee || 0) > 0
                  ? `₹${Number(fee).toLocaleString("en-IN")}`
                  : "Free"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom-right Concave Curved Cutout with Rotating Explore & Join Button */}
      <div className="absolute bottom-0 right-0 z-10 flex h-[76px] w-[76px] items-center justify-center rounded-tl-[34px] bg-white pl-1.5 pt-1.5">
        <span
          aria-hidden="true"
          style={CUTOUT_FILLET}
          className="pointer-events-none absolute bottom-full right-0 h-[18px] w-[18px]"
        />
        <span
          aria-hidden="true"
          style={CUTOUT_FILLET}
          className="pointer-events-none absolute bottom-0 right-full h-[18px] w-[18px]"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenDetails();
          }}
          aria-label={`Explore course details: ${title}`}
          className="group/badge relative flex h-[62px] w-[62px] shrink-0 cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-[#ff5a2a]/40"
        >
          {/* Continuously Rotating Circular Text Ring */}
          <svg
            viewBox="0 0 100 100"
            className="animate-spin-slow h-full w-full text-slate-800/75 transition-colors group-hover/badge:text-[#ff5a2a]"
            aria-hidden="true"
          >
            <defs>
              <path
                id={circleId}
                d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
              />
            </defs>
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            <text className="fill-current text-[9.5px] font-semibold uppercase tracking-[0.21em]">
              <textPath href={`#${circleId}`} startOffset="0%">
                {learningInfo
                  ? "• VIEW COURSE • DETAILS"
                  : "• EXPLORE COURSE • JOIN NOW"}
              </textPath>
            </text>
          </svg>

          {/* Center Orange Action Circle */}
          <span className="absolute grid h-9 w-9 place-items-center rounded-full bg-[#ff5a2a] text-white shadow-[0_6px_16px_rgba(255,90,42,0.4)] transition-transform duration-300 group-hover/badge:scale-110 group-hover/badge:bg-[#0a0605]">
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </button>
      </div>
    </article>
  );
};

export default CourseCard;
