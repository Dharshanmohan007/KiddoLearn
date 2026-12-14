import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit3,
  ExternalLink,
  HelpCircle,
  Lock,
  Play,
  Plus,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { normalizeCourseChapters } from "../../utils/courseDetailsHelpers";

const getLessonApprovalStatus = (lesson) =>
  String(lesson?.approvalStatus || "pending").toLowerCase();

export default function CourseCurriculumSection({
  course,
  chapters: chaptersProp,
  onPlayLesson,
  editable = false,
  canEditVideos = true,
  showLessonStatusTabs = false,
  showModerationStatus: showModerationStatusProp = false,
  adminModeration = null,
  emptyChaptersMessage = "",
  approvalPendingMessage = "",
  onAddChapter,
  onEditChapter,
  onDeleteChapter,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
  userWatchState = null,
  purchaseState = null,
  quizMap = {},
  lessonProgressMap = {},
  courseQuiz = null,
  onViewQuiz = null,
}) {
  const chapters = useMemo(() => {
    if (Array.isArray(chaptersProp)) {
      return chaptersProp;
    }
    return normalizeCourseChapters(course);
  }, [chaptersProp, course]);

  const showModerationStatus = Boolean(
    showModerationStatusProp || editable || showLessonStatusTabs || adminModeration
  );
  const [lessonStatusFilter, setLessonStatusFilter] = useState("all");
  const effectiveStatusFilter = showLessonStatusTabs ? lessonStatusFilter : "all";

  const lessonStatusCounts = useMemo(() => {
    const counts = { all: 0, pending: 0, approved: 0, rejected: 0 };
    chapters.forEach((ch) => {
      (ch.lessons || []).forEach((lesson) => {
        counts.all += 1;
        const status = getLessonApprovalStatus(lesson);
        if (status === "approved") counts.approved += 1;
        else if (status === "rejected") counts.rejected += 1;
        else counts.pending += 1;
      });
    });
    return counts;
  }, [chapters]);

  const visibleChapters = useMemo(() => {
    return chapters
      .map((ch, originalChapterIdx) => {
        const mappedLessons = (ch.lessons || []).map(
          (lesson, originalLessonIdx) => ({
            ...lesson,
            _originalLessonIdx: originalLessonIdx,
          })
        );
        const filteredLessons =
          effectiveStatusFilter === "all"
            ? mappedLessons
            : mappedLessons.filter(
                (lesson) =>
                  getLessonApprovalStatus(lesson) === effectiveStatusFilter
              );
        return {
          ...ch,
          _originalChapterIdx: originalChapterIdx,
          lessons: filteredLessons,
        };
      })
      .filter((ch) => effectiveStatusFilter === "all" || ch.lessons.length > 0);
  }, [chapters, effectiveStatusFilter]);

  const activeChapterId = useMemo(() => {
    const activeLessonId = userWatchState?.activeLessonId;
    if (!activeLessonId) return visibleChapters[0]?.id || null;
    const match = visibleChapters.find((ch) =>
      (ch.lessons || []).some((l) => l.id === activeLessonId)
    );
    return match?.id || visibleChapters[0]?.id || null;
  }, [visibleChapters, userWatchState?.activeLessonId]);

  const [expandedIds, setExpandedIds] = useState(null);

  const resolvedExpandedIds = useMemo(() => {
    if (expandedIds !== null) return expandedIds;
    const defaultId = activeChapterId || visibleChapters[0]?.id;
    return defaultId ? [defaultId] : [];
  }, [expandedIds, activeChapterId, visibleChapters]);

  const toggleChapter = (id) => {
    setExpandedIds((prev) => {
      const current = prev !== null ? prev : resolvedExpandedIds;
      return current.includes(id) ? [] : [id];
    });
  };

  const totalLessons = chapters.reduce(
    (sum, ch) => sum + (ch.lessons?.length || 0),
    0
  );

  const watchedSet = useMemo(
    () => new Set(userWatchState?.watchedIds || []),
    [userWatchState?.watchedIds]
  );

  const unlockedChapterSet = useMemo(
    () => new Set(purchaseState?.purchasedChapterIds || []),
    [purchaseState?.purchasedChapterIds]
  );

  return (
    <div className="min-w-0 space-y-5">
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
              / Structured Learning Path /
            </p>
            <h2 className="headfont mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Course Curriculum
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {chapters.length} Chapters • {totalLessons} Lessons •{" "}
              {course?.duration || "Self-paced"} total length
            </p>
          </div>

          {typeof userWatchState?.progressPct === "number" && (
            <span className="headfont text-base font-extrabold text-[#f0440a] sm:text-lg">
              {userWatchState.progressPct}%
            </span>
          )}

          {editable ? (
            <button
              type="button"
              onClick={onAddChapter}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Chapter
            </button>
          ) : (
            approvalPendingMessage && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-800">
                <Lock className="h-3 w-3 shrink-0 text-amber-600" />
                {approvalPendingMessage}
              </span>
            )
          )}
        </div>

        {/* Overall Course Completion Progress Bar (My Learning / Purchased View matching Image 2) */}
        {typeof userWatchState?.progressPct === "number" && (
          <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              style={{ width: `${userWatchState.progressPct}%` }}
              className={`h-full rounded-full transition-all duration-300 ${
                userWatchState.progressPct >= 100
                  ? "bg-emerald-500"
                  : "bg-gradient-to-r from-[#f0440a] to-[#ff7650]"
              }`}
            />
          </div>
        )}

        {/* Full-Course Purchase Strip (for Unpurchased / Partially Unlocked View) */}
        {purchaseState &&
          !purchaseState.isCourseEnrolled &&
          !purchaseState.compactBundleBar && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f0440a]/20 bg-[#fff6f2] p-3.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                Full Course Access
              </p>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <button
                  type="button"
                  onClick={() => purchaseState.onUnlockCourse?.()}
                  className="headfont cursor-pointer text-xl font-extrabold text-slate-900 transition hover:text-[#f0440a]"
                  title="Buy complete course"
                >
                  ₹{purchaseState.courseFee}
                </button>
                {Number(purchaseState.originalFee) > Number(purchaseState.courseFee) && (
                  <span className="text-xs font-medium text-slate-400 line-through">
                    ₹{purchaseState.originalFee}
                  </span>
                )}
                {purchaseState.purchasedChapterIds?.length > 0 && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {purchaseState.purchasedChapterIds.length}/{chapters.length} chapters unlocked
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => purchaseState.onUnlockCourse?.()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#f0440a]/20 transition hover:bg-[#cf3607]"
            >
              Buy Full Course
            </button>
          </div>
        )}

        {/* Lesson Approval Status Filter Tabs (Instructor / Admin) */}
        {showLessonStatusTabs && totalLessons > 0 && (
          <div
            role="tablist"
            aria-label="Filter lessons by approval status"
            className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100/90 p-1"
          >
            {[
              { id: "all", label: "All", count: lessonStatusCounts.all },
              {
                id: "pending",
                label: "Pending with Admin",
                count: lessonStatusCounts.pending,
              },
              {
                id: "approved",
                label: "Approved",
                count: lessonStatusCounts.approved,
              },
              {
                id: "rejected",
                label: "Rejected",
                count: lessonStatusCounts.rejected,
              },
            ].map((tab) => {
              const isSelected = effectiveStatusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setLessonStatusFilter(tab.id);
                    setExpandedIds(null);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isSelected
                        ? tab.id === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : tab.id === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : tab.id === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-[#f0440a]/10 text-[#f0440a]"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Chapter Accordions */}
        {chapters.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
            <p className="text-xs font-semibold text-slate-700">
              No chapters added yet
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {emptyChaptersMessage ||
                (editable
                  ? "Click Add Chapter above to create your first module and price."
                  : "Course chapters will appear here once added.")}
            </p>
          </div>
        ) : visibleChapters.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
            <p className="text-xs font-semibold text-slate-700">
              No lessons in this approval state
            </p>
            <button
              type="button"
              onClick={() => {
                setLessonStatusFilter("all");
                setExpandedIds(null);
              }}
              className="mt-2.5 inline-flex cursor-pointer items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
            >
              Show All Lessons
            </button>
          </div>
        ) : (
        <div className="mt-5 space-y-3">
          {visibleChapters.map((chapter) => {
            const chapterIdx = chapter._originalChapterIdx;
            const isOpen = resolvedExpandedIds.includes(chapter.id);
            const isChapterUnlocked = purchaseState
              ? Boolean(purchaseState.isCourseEnrolled) ||
                unlockedChapterSet.has(chapter.id)
              : false;
            return (
              <div
                key={chapter.id}
                className={`overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors ${
                  isOpen ? "shadow-xs" : ""
                }`}
              >
                <div
                  className={`flex items-center justify-between gap-2 transition-colors ${
                    isOpen ? "bg-slate-100/80" : "bg-white hover:bg-slate-50/80"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleChapter(chapter.id)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2.5 px-3 py-3 text-left sm:gap-3 sm:px-4 sm:py-3.5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-bold transition-colors sm:h-10 sm:w-10 ${
                          isOpen
                            ? "bg-[#0a0605] text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {chapter.number}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f0440a]">
                          Chapter ({chapter.lessons.length})
                        </p>
                        <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                          {chapter.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 sm:hidden">
                          {chapter.lessons.length} lessons • {chapter.duration}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                      {chapter.duration && (
                        <span className="hidden text-xs text-slate-500 sm:inline">
                          {chapter.duration}
                        </span>
                      )}
                      {userWatchState &&
                        lessonProgressMap?.[chapter.id] && (
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              lessonProgressMap[chapter.id].isCompleted
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-[#f0440a]/10 text-[#f0440a]"
                            }`}
                          >
                            {lessonProgressMap[chapter.id].progressPercentage}%
                          </span>
                        )}
                      {purchaseState ? (
                        isChapterUnlocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Unlocked
                          </span>
                        ) : (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              purchaseState.onUnlockChapter?.(chapter);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                e.stopPropagation();
                                purchaseState.onUnlockChapter?.(chapter);
                              }
                            }}
                            title={`Unlock "${chapter.title}" for ₹${chapter.price ?? 0}`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#f0440a]/30 bg-[#f0440a]/10 px-2.5 py-1 text-[11px] font-bold text-[#f0440a] transition hover:bg-[#f0440a] hover:text-white"
                          >
                            <Lock className="h-3 w-3" />
                            <span>
                              {purchaseState.unlockButtonPrefix || "Buy"} ₹
                              {chapter.price ?? 0}
                            </span>
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-[#f0440a]/25 bg-[#f0440a]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#f0440a]">
                          ₹{chapter.price ?? 0}
                        </span>
                      )}
                      {!editable && onViewQuiz && quizMap?.[chapter.id] && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          <HelpCircle className="h-3 w-3" />
                          Quiz
                        </span>
                      )}
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-slate-600">
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </div>
                  </button>

                  {editable && (
                    <div className="flex shrink-0 items-center gap-1 pr-3">
                      {course?.id && (
                        <a
                          href={`/instructor/courses/${course.id}/lessons/${chapter.id}/quiz`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={
                            quizMap?.[chapter.id]
                              ? "Edit lesson quiz in new tab"
                              : "Add optional lesson quiz in new tab"
                          }
                          className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold transition ${
                            quizMap?.[chapter.id]
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border-slate-200 bg-white text-slate-600 hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                          }`}
                        >
                          <HelpCircle className="h-3 w-3" />
                          <span>{quizMap?.[chapter.id] ? "Quiz" : "+ Quiz"}</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditChapter?.(chapter, chapterIdx)}
                        title="Edit chapter title & price"
                        aria-label={`Edit ${chapter.title}`}
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteChapter?.(chapter, chapterIdx)}
                        title="Delete chapter"
                        aria-label={`Delete ${chapter.title}`}
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-white">
                    {chapter.lessons.length === 0 ? (
                      <div className="px-4 py-5 text-center text-xs text-slate-400">
                        No lessons added to this chapter yet.
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {chapter.lessons.map((lesson) => {
                          const lessonIdx = lesson._originalLessonIdx;
                          const lessonStatus = getLessonApprovalStatus(lesson);
                          const isCurrent =
                            userWatchState?.activeLessonId === lesson.id;
                          const isWatched = watchedSet.has(lesson.id);
                          const stopInfo =
                            userWatchState?.lessonTimestamps?.[lesson.id];
                          const hasStoppedTime =
                            stopInfo && Number(stopInfo.stoppedAt) > 0;
                          const showContinueBorder =
                            !isWatched && (isCurrent || hasStoppedTime);

                          const hasUploadedVideo = Boolean(
                            lesson.videoMeta?.status === "ready" ||
                              lesson.video?.status === "ready" ||
                              lesson.videoUrl ||
                              lesson.videoMeta?.size > 0 ||
                              lesson.videoMeta?.originalName ||
                              lesson.videoName ||
                              (lesson.fileSize && lesson.fileSize !== "0 B")
                          );
                          const isLockedForPurchase =
                            Boolean(purchaseState) &&
                            !isChapterUnlocked &&
                            !lesson.free;
                          const isNotUploaded =
                            !purchaseState && !userWatchState && !hasUploadedVideo;
                          const isAccessible = purchaseState
                            ? !isLockedForPurchase
                            : Boolean(userWatchState) ||
                              (hasUploadedVideo && !isNotUploaded);

                          return (
                            <li
                              key={lesson.id}
                              className={`relative transition-colors ${
                                showContinueBorder
                                  ? "bg-[#fff6f2]/90 before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-[4px] before:bg-[#f0440a]"
                                  : isCurrent
                                    ? "bg-slate-50/80"
                                    : "hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  disabled={isNotUploaded}
                                  onClick={() => {
                                    if (isNotUploaded) return;
                                    if (isLockedForPurchase) {
                                      purchaseState?.onUnlockChapter?.(
                                        chapter,
                                        lesson
                                      );
                                      return;
                                    }
                                    onPlayLesson?.(lesson);
                                  }}
                                  title={
                                    isNotUploaded
                                      ? "Video not uploaded yet"
                                      : undefined
                                  }
                                  className={`flex min-w-0 flex-1 items-center justify-between gap-2 px-3 py-2.5 text-left sm:gap-3 sm:px-4 sm:py-3 ${
                                    isNotUploaded
                                      ? "cursor-not-allowed opacity-70"
                                      : "cursor-pointer"
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    <span
                                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                                        isCurrent
                                          ? "bg-[#f0440a] text-white shadow-xs"
                                          : isWatched
                                            ? "bg-emerald-500/15 text-emerald-700"
                                            : isAccessible
                                              ? "bg-indigo-50 text-[#f0440a]"
                                              : "bg-slate-100 text-slate-400"
                                      }`}
                                    >
                                      {isWatched && !isCurrent ? (
                                        <CheckCircle2 className="h-4 w-4" />
                                      ) : isNotUploaded ? (
                                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                                      ) : isAccessible ? (
                                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                                      ) : (
                                        <Lock className="h-3.5 w-3.5" />
                                      )}
                                    </span>

                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                          Lesson {lesson.number}
                                        </p>
                                        {isCurrent && (
                                          <span className="rounded bg-[#f0440a] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                            Playing
                                          </span>
                                        )}
                                        {showModerationStatus &&
                                          hasUploadedVideo &&
                                          (lessonStatus === "approved" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                              <CheckCircle2 className="h-3 w-3" />
                                              Approved
                                            </span>
                                          ) : lessonStatus === "rejected" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                                              <XCircle className="h-3 w-3" />
                                              Rejected
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                              <Clock className="h-3 w-3 text-amber-600" />
                                              Pending with Admin
                                            </span>
                                          ))}
                                      </div>
                                      <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                                        {lesson.title}
                                      </p>
                                      {showModerationStatus &&
                                        lessonStatus === "rejected" &&
                                        lesson.rejectionReason && (
                                          <p className="mt-0.5 line-clamp-2 text-[11px] font-medium text-red-600">
                                            Reason: {lesson.rejectionReason}
                                          </p>
                                        )}
                                    </div>
                                  </div>

                                  <div className="flex shrink-0 items-center gap-2 text-xs">
                                    {lesson.free &&
                                      (!userWatchState ||
                                        (purchaseState && !isChapterUnlocked)) && (
                                        <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#f0440a]">
                                          {purchaseState ? "Free" : "Preview"}
                                        </span>
                                      )}
                                    <span className="text-slate-500">
                                      {lesson.duration}
                                    </span>
                                    {!editable &&
                                      (!userWatchState || isLockedForPurchase) && (
                                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                                      )}
                                  </div>
                                </button>

                                {userWatchState?.onToggleWatched &&
                                  !isLockedForPurchase ? (
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      userWatchState.onToggleWatched(e, lesson)
                                    }
                                    className={`mr-3 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                                      isWatched
                                        ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25"
                                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-[#f0440a]"
                                    }`}
                                  >
                                    {isWatched && (
                                      <CheckCircle2 className="h-3 w-3" />
                                    )}
                                    <span>
                                      {isWatched ? "Completed" : "Mark Done"}
                                    </span>
                                  </button>
                                ) : (
                                  userWatchState &&
                                  !isLockedForPurchase &&
                                  isWatched && (
                                    <span className="mr-3 inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                                      <CheckCircle2 className="h-3 w-3" />
                                      Completed
                                    </span>
                                  )
                                )}

                                {adminModeration && (
                                  <div className="flex shrink-0 items-center gap-1 pr-3">
                                    {lessonStatus !== "approved" && (
                                      <button
                                        type="button"
                                        disabled={
                                          adminModeration.actionLoadingId ===
                                          lesson.id
                                        }
                                        onClick={() =>
                                          adminModeration.onApproveLesson?.(
                                            lesson
                                          )
                                        }
                                        title="Approve lesson"
                                        aria-label={`Approve ${lesson.title}`}
                                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                      >
                                        <Check className="h-3 w-3" />
                                        Approve
                                      </button>
                                    )}
                                    {lessonStatus !== "rejected" && (
                                      <button
                                        type="button"
                                        disabled={
                                          adminModeration.actionLoadingId ===
                                          lesson.id
                                        }
                                        onClick={() =>
                                          adminModeration.onRejectLesson?.(
                                            lesson
                                          )
                                        }
                                        title="Reject lesson"
                                        aria-label={`Reject ${lesson.title}`}
                                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 text-[11px] font-bold text-red-700 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                      >
                                        <X className="h-3 w-3" />
                                        Reject
                                      </button>
                                    )}
                                  </div>
                                )}

                                {editable && (
                                  <div className="flex shrink-0 items-center gap-1 pr-3">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onEditLesson?.(
                                          chapter,
                                          chapterIdx,
                                          lesson,
                                          lessonIdx
                                        )
                                      }
                                      title="Edit lesson"
                                      aria-label={`Edit ${lesson.title}`}
                                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onDeleteLesson?.(
                                          chapter,
                                          chapterIdx,
                                          lesson
                                        )
                                      }
                                      title="Delete lesson"
                                      aria-label={`Delete ${lesson.title}`}
                                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {/* Lesson Quiz Action (Admin overview OR Student take quiz) */}
                    {!editable &&
                      quizMap?.[chapter.id] &&
                      (onViewQuiz || !purchaseState || isChapterUnlocked) && (
                        <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-[#fffaf7] px-4 py-2.5">
                          <div className="flex min-w-0 items-center gap-2 text-xs">
                            <HelpCircle className="h-4 w-4 shrink-0 text-[#f0440a]" />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-800">
                                {quizMap[chapter.id].title || "Lesson Quiz"}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {quizMap[chapter.id].questionsCount ??
                                  quizMap[chapter.id].questions?.length ??
                                  0}{" "}
                                questions
                                {onViewQuiz
                                  ? ` · Pass ${quizMap[chapter.id].passingPercentage ?? 0}%`
                                  : quizMap[chapter.id].isCompleted
                                    ? ` · Completed (${quizMap[chapter.id].bestPercentage ?? 100}%)`
                                    : " · Mandatory to complete lesson"}
                              </p>
                            </div>
                          </div>

                          {onViewQuiz ? (
                            <button
                              type="button"
                              onClick={() =>
                                onViewQuiz(quizMap[chapter.id], chapter)
                              }
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#f0440a]/30 bg-white px-3 py-1.5 text-[11px] font-bold text-[#f0440a] transition hover:bg-[#f0440a] hover:text-white"
                            >
                              <span>View Overview</span>
                            </button>
                          ) : (
                            <a
                              href={`/student/quizzes/${quizMap[chapter.id]._id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                                quizMap[chapter.id].isCompleted
                                  ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  : "bg-[#f0440a] text-white hover:bg-[#cf3607]"
                              }`}
                            >
                              <span>
                                {quizMap[chapter.id].isCompleted
                                  ? "Retake Quiz"
                                  : "Take Quiz"}
                              </span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}

                    {editable && (
                      <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
                        {canEditVideos ? (
                          <button
                            type="button"
                            onClick={() => onAddLesson?.(chapter, chapterIdx)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#f0440a] transition hover:text-[#cf3607]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add Lesson / Video to Chapter {chapter.number}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
                            <Lock className="h-3 w-3" />
                            Adding videos unlocks after Admin approves this course
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        )}

        {/* Course Final Quiz (Admin inline inside Course Curriculum) */}
        {!editable && onViewQuiz && courseQuiz && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f0440a]/20 bg-[#fffaf7] p-3.5 sm:p-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <HelpCircle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                  Course Final Quiz
                </p>
                <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                  {courseQuiz.title || "Course Final Quiz"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {courseQuiz.questionsCount ??
                    courseQuiz.questions?.length ??
                    0}{" "}
                  questions · Pass {Number(courseQuiz.passingPercentage) || 0}%
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onViewQuiz(courseQuiz)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#f0440a]/30 bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#f0440a] transition hover:bg-[#f0440a] hover:text-white"
            >
              <span>View Overview</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
