import { useEffect } from "react";
import { Check, ChevronRight, Clock, Lock, X } from "lucide-react";

/**
 * Blurred purchase/unlock modal matching the Image 2 layout in KiddoLearn's theme.
 * Supports unlocking either an individual chapter or the complete course.
 */
export default function CourseUnlockModal({
  open = false,
  mode = "chapter", // "chapter" | "course"
  course,
  chapter = null,
  lesson = null,
  chapters = [],
  courseFee = 499,
  originalFee = 0,
  onClose,
  onPurchaseChapter,
  onPurchaseCourse,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || !course) return null;

  const isChapterMode = mode === "chapter" && Boolean(chapter);
  const totalLessons = chapters.reduce(
    (sum, ch) => sum + (ch.lessons?.length || 0),
    0
  );

  const chapterPrice = Number(chapter?.price ?? 199);
  const activePrice = isChapterMode ? chapterPrice : courseFee;

  const chapterLessons = chapter?.lessons || [];
  const highlightedLesson =
    lesson?.title ||
    chapterLessons.find((l) => !l.free)?.title ||
    chapterLessons[0]?.title ||
    chapter?.title ||
    "all guided lessons";

  const checklistItems = isChapterMode
    ? chapterLessons.slice(0, 6).map((item) => ({
        id: item.id,
        label: item.title,
      }))
    : chapters.slice(0, 6).map((ch) => ({
        id: ch.id,
        label: `Ch ${ch.number}: ${ch.title}`,
      }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={
        isChapterMode
          ? `Unlock ${chapter.title}`
          : `Unlock ${course.title}`
      }
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Top Cover Image + Center Lock Badge + Close Button */}
        <div className="relative h-48 w-full bg-[#0a0605] sm:h-52">
          {course.image && (
            <img
              src={course.image}
              alt={course.title}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0605]/55 via-[#0a0605]/20 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close purchase popup"
            className="absolute right-3.5 top-3.5 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white text-slate-900 shadow-lg transition hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-[#f0440a] shadow-xl ring-4 ring-white/30">
              <Lock className="h-6 w-6" />
            </span>
          </div>
        </div>

        {/* Popup Details & Action Controls */}
        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#f0440a]">
              {isChapterMode
                ? `CHAPTER ${chapter.number} · ${chapterLessons.length} LESSONS`
                : `COMPLETE COURSE · ${chapters.length} CHAPTERS · ${totalLessons} LESSONS`}
            </p>

            <h2 className="headfont mt-1 text-xl font-bold leading-snug tracking-tight text-slate-900 sm:text-2xl">
              {isChapterMode
                ? `Unlock ${chapter.title}`
                : `Unlock ${course.title}`}
            </h2>

            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Clock className="h-3.5 w-3.5 text-[#f0440a]" />
              <span>
                {isChapterMode
                  ? chapter.duration || "45m"
                  : course.duration || "12h 30m"}{" "}
                of guided learning
              </span>
            </p>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
              {isChapterMode ? (
                <>
                  Unlock this complete chapter, including{" "}
                  <strong className="font-semibold text-slate-800">
                    {highlightedLesson}
                  </strong>{" "}
                  and every other lesson in this section.
                </>
              ) : (
                <>
                  Unlock full lifetime access to{" "}
                  <strong className="font-semibold text-slate-800">
                    {course.title}
                  </strong>
                  , all {chapters.length} chapters, {totalLessons} video
                  lessons, and downloadable practice worksheets.
                </>
              )}
            </p>
          </div>

          {/* Checklist of Lessons / Chapters */}
          {checklistItems.length > 0 && (
            <div className="rounded-2xl border border-[#f0440a]/15 bg-[#fff6f2] p-3.5 sm:p-4">
              <ul className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                {checklistItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2 text-[11px] font-medium text-slate-700"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                    <span className="line-clamp-2">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Price Row */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-slate-500">
              {isChapterMode
                ? "Complete chapter access"
                : "Complete lifetime course access"}
            </span>
            <div className="flex items-baseline gap-2">
              {!isChapterMode && Number(originalFee) > Number(courseFee) && (
                <span className="text-xs font-medium text-slate-400 line-through">
                  ₹{originalFee}
                </span>
              )}
              <span className="headfont text-2xl font-extrabold text-slate-900">
                ₹{activePrice}
              </span>
            </div>
          </div>

          {/* Stacked Pill CTA Buttons matching Reference Image 2 */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                if (isChapterMode) {
                  onPurchaseChapter?.(chapter);
                } else {
                  onPurchaseCourse?.();
                }
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
            >
              <span>
                {isChapterMode
                  ? `Unlock This Chapter • ₹${chapterPrice}`
                  : `Unlock Complete Course for ₹${courseFee}`}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>

            {isChapterMode ? (
              <button
                type="button"
                onClick={() => onPurchaseCourse?.()}
                className="w-full cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-900 transition hover:border-[#f0440a]/40 hover:bg-[#fff6f2] hover:text-[#f0440a]"
              >
                Unlock Complete Course for ₹{courseFee}
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="w-full cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
