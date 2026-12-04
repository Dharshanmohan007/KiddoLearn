import { useEffect } from "react";
import { Check, ChevronRight, Clock, Lock, X } from "lucide-react";

/**
 * Right-side off-canvas purchase drawer in KiddoLearn's theme.
 * Supports unlocking either an individual chapter or the complete course.
 */
export default function CourseUnlockModal({
  open = false,
  mode = "chapter", // "chapter" | "course"
  course,
  chapter = null,
  lesson = null,
  chapters = [],
  courseFee = 0,
  originalFee = 0,
  pendingTransaction = null,
  initiatingPayment = false,
  onResumePending,
  onClose,
  onPurchaseChapter,
  onPurchaseCourse,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !course) return null;

  const isChapterMode = mode === "chapter" && Boolean(chapter);
  const totalLessons = chapters.reduce(
    (sum, ch) => sum + (ch.lessons?.length || 0),
    0
  );

  const chapterPrice = Number(chapter?.price ?? 0);
  const activePrice = isChapterMode ? chapterPrice : courseFee;

  const chapterLessons = chapter?.lessons || [];
  const highlightedLesson =
    lesson?.title ||
    chapterLessons.find((l) => !l.free)?.title ||
    chapterLessons[0]?.title ||
    chapter?.title ||
    "all guided lessons";

  const checklistItems = isChapterMode
    ? chapterLessons.slice(0, 8).map((item) => ({
        id: item.id,
        label: item.title,
      }))
    : chapters.slice(0, 8).map((ch) => ({
        id: ch.id,
        label: `Ch ${ch.number}: ${ch.title}`,
      }));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={
        isChapterMode
          ? `Unlock ${chapter.title}`
          : `Unlock ${course.title}`
      }
      onClick={onClose}
    >
      {/* Right-side Off-Canvas Drawer */}
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[440px] flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Top Cover Image Banner */}
        <div className="relative h-44 w-full shrink-0 bg-[#0a0605] sm:h-48">
          {course.image && (
            <img
              src={course.image}
              alt={course.title}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0605]/65 via-[#0a0605]/25 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close purchase drawer"
            className="absolute right-4 top-4 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white text-slate-900 shadow-lg transition hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="grid h-13 w-13 place-items-center rounded-full bg-white text-[#f0440a] shadow-xl ring-4 ring-white/30">
              <Lock className="h-5 w-5" />
            </span>
          </div>
        </div>

        {/* Scrollable Content Details */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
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
                  ? chapter.duration || "Self-paced"
                  : course.duration || "Self-paced"}{" "}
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

          {/* Checklist of Included Lessons / Chapters */}
          {checklistItems.length > 0 && (
            <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/80 p-3.5 sm:p-4">
              <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#f0440a]">
                {isChapterMode ? "Included in this chapter" : "What is included"}
              </p>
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
        </div>

        {/* Sticky Bottom Price & Action Controls */}
        <div className="shrink-0 space-y-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between">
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

          <div className="space-y-2.5">
            {pendingTransaction ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-900">
                    Pending Payment Found
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                    {pendingTransaction.transactionRef || "Pending"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-amber-800">
                  Complete your previous pending transaction (₹
                  {pendingTransaction.amount ?? (isChapterMode ? chapterPrice : courseFee)}) or
                  start a fresh payment below.
                </p>
                <button
                  type="button"
                  disabled={initiatingPayment}
                  onClick={() => onResumePending?.(pendingTransaction)}
                  className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-amber-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>Complete Pending Payment</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}

            <button
              type="button"
              disabled={initiatingPayment}
              onClick={() => {
                if (isChapterMode) {
                  onPurchaseChapter?.(chapter);
                } else {
                  onPurchaseCourse?.();
                }
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#f0440a]/25 transition hover:bg-[#cf3607] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {initiatingPayment
                  ? "Opening Payment..."
                  : isChapterMode
                    ? `Unlock This Chapter • ₹${chapterPrice}`
                    : `Unlock Complete Course for ₹${courseFee}`}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>

            {isChapterMode ? (
              <button
                type="button"
                disabled={initiatingPayment}
                onClick={() => onPurchaseCourse?.()}
                className="w-full cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-900 transition hover:border-[#f0440a]/40 hover:bg-indigo-50 hover:text-[#f0440a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {initiatingPayment
                  ? "Please wait..."
                  : `Unlock Complete Course for ₹${courseFee}`}
              </button>
            ) : (
              <button
                type="button"
                disabled={initiatingPayment}
                onClick={onClose}
                className="w-full cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
