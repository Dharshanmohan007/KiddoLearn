import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  MessageSquare,
  Play,
  ShieldCheck,
  Star,
  User,
} from "lucide-react";
import CustomCourseVideoPlayer from "./CustomCourseVideoPlayer";
import LessonVideoPlayer from "./LessonVideoPlayer";
import { isPrivateLessonVideo } from "../../services/lessonVideoService";
import CourseCurriculumSection from "../Admin/CourseCurriculumSection";
import { normalizeCourseForDetails } from "../../utils/courseDetailsHelpers";
import { fetchCourseQuizProgressApi } from "../../services/quizService";

/**
 * Purchased / My Learning course player view matching Reference Image 2
 * in KiddoLearn colors (#f0440a orange, #0a0605 obsidian), supporting full
 * interactive video controls, lesson notes/resources tabs, and chapter-wise
 * unlock popups when some chapters are not yet purchased.
 */
export default function PurchasedCourseDetailsView({
  course,
  chapters = [],
  courseFee = 0,
  originalFee = 0,
  isEnrolled = false,
  purchasedChapterIds = [],
  activeLesson,
  activeVideoUrl,
  videoRef,
  activeStoppedSeconds = 0,
  activeStoppedWhen = "",
  formatStoppedTimestamp,
  formatLastWatchedTime,
  progress,
  resumeState,
  onVideoLoadedMetadata,
  onVideoTimeUpdate,
  onVideoPauseOrSeek,
  onVideoEnded,
  onRestartLesson,
  onPlayLesson,
  onToggleWatched,
  onUnlockChapter,
  onUnlockCourse,
  hasPrevLesson = false,
  hasNextLesson = false,
  onPrevLesson,
  onNextLesson,
  isCourseCompleted = false,
  myFeedback = null,
  onOpenFeedback,
}) {
  const [activeNoteTab, setActiveNoteTab] = useState("notes");
  const [showInstructorBio, setShowInstructorBio] = useState(false);
  const [quizProgressData, setQuizProgressData] = useState(null);

  useEffect(() => {
    const cid = course?.id || course?._id;
    if (!cid || !isEnrolled) return undefined;
    let active = true;

    const loadQuizProgress = () => {
      fetchCourseQuizProgressApi(cid)
        .then((data) => {
          if (active && data) setQuizProgressData(data);
        })
        .catch(() => {});
    };

    loadQuizProgress();
    window.addEventListener("focus", loadQuizProgress);
    return () => {
      active = false;
      window.removeEventListener("focus", loadQuizProgress);
    };
  }, [course?.id, course?._id, isEnrolled]);

  const lessonQuizMap = {};
  const lessonProgressMap = {};
  for (const l of quizProgressData?.lessons || []) {
    if (l.quiz) {
      lessonQuizMap[l._id] = l.quiz;
    }
    lessonProgressMap[l._id] = {
      progressPercentage: Number(l.progressPercentage) || 0,
      isCompleted: Boolean(l.isCompleted),
    };
  }
  const courseQuiz = quizProgressData?.courseQuiz || null;
  const effectiveCourseProgressPct =
    typeof quizProgressData?.enrollment?.progressPercentage === "number"
      ? quizProgressData.enrollment.progressPercentage
      : progress.percentage;

  const normalized = normalizeCourseForDetails(course);
  if (!normalized) return null;

  const unlockedSet = new Set(purchasedChapterIds);
  const lockedChapterCount = isEnrolled
    ? 0
    : chapters.filter((ch) => !unlockedSet.has(ch.id)).length;

  const isLessonWatched = activeLesson
    ? progress.watchedIds.includes(activeLesson.id)
    : false;

  const handleDownloadNotes = () => {
    const title = activeLesson?.title || normalized.title;
    const notesText = [
      `${normalized.title}`,
      `Chapter ${activeLesson?.chapterNumber || "01"}: ${activeLesson?.chapterTitle || ""}`,
      `Lesson: ${title}`,
      "",
      "Key Learning Points:",
      ...normalized.learningOutcomes.map((item, idx) => `${idx + 1}. ${item}`),
    ].join("\n");

    const blob = new Blob([notesText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${(title || "lesson-notes")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-notes.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded notes for "${title}"`);
  };

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
      {/* ================= LEFT COLUMN: VIDEO PLAYER + LESSON NOTES ================= */}
      <div className="min-w-0 space-y-5 lg:col-span-7">
        {/* Custom Interactive Video Player (Play, Sound, Mute, Captions, Fullscreen) */}
        {isPrivateLessonVideo(activeLesson, course) ? (
          <LessonVideoPlayer
            videoId={activeLesson?.id || activeLesson?._id}
            title={activeLesson?.title}
            poster={normalized.image}
            videoRef={videoRef}
            savedStoppedSeconds={activeStoppedSeconds}
            onLoadedMetadata={onVideoLoadedMetadata}
            onTimeUpdate={onVideoTimeUpdate}
            onPauseOrSeek={onVideoPauseOrSeek}
            onEnded={onVideoEnded}
          />
        ) : (
          <CustomCourseVideoPlayer
            course={course}
            courseId={course.id}
            lesson={activeLesson}
            videoUrl={activeVideoUrl}
            poster={normalized.image}
            videoRef={videoRef}
            savedStoppedSeconds={activeStoppedSeconds}
            lastWatchedWhen={activeStoppedWhen}
            onLoadedMetadata={onVideoLoadedMetadata}
            onTimeUpdate={onVideoTimeUpdate}
            onPauseOrSeek={onVideoPauseOrSeek}
            onEnded={onVideoEnded}
            onRestartLesson={onRestartLesson}
          />
        )}

        {/* Active Lesson Info, Instructor Row & Notes / Resources Tabs (Image 2 style) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          {/* Eyebrow + Action Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#f0440a]">
              Chapter {activeLesson?.chapterNumber || "01"} ·{" "}
              {activeLesson?.chapterTitle || normalized.title}
            </p>

            {activeLesson && (
              <div className="flex flex-wrap items-center gap-2">
                {activeStoppedSeconds > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fff6f2] px-2.5 py-1 text-[11px] font-bold text-[#f0440a]">
                    <Clock className="h-3 w-3" />
                    Left off at {formatStoppedTimestamp(activeStoppedSeconds)}
                  </span>
                )}
                {(hasPrevLesson || hasNextLesson) && (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      disabled={!hasPrevLesson}
                      onClick={() => onPrevLesson?.()}
                      aria-label="Previous lesson"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 transition hover:border-[#f0440a]/40 hover:text-[#f0440a] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3 w-3" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={!hasNextLesson}
                      onClick={() => onNextLesson?.()}
                      aria-label="Next lesson"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 transition hover:border-[#f0440a]/40 hover:text-[#f0440a] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={(e) => onToggleWatched?.(e, activeLesson)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    isLessonWatched
                      ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25"
                      : "bg-slate-100 text-slate-700 hover:bg-[#fff6f2] hover:text-[#f0440a]"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isLessonWatched ? "Watched" : "Mark Completed"}
                </button>
              </div>
            )}
          </div>

          <h1 className="headfont mt-2 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
            {activeLesson?.title || normalized.title}
          </h1>

          <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {normalized.overview ||
              normalized.description ||
              "Follow along step-by-step with your instructor and use the lesson notes below to reinforce key concepts."}
          </p>

          {/* Instructor Mini Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3">
              {normalized.instructorObj?.avatar ? (
                <img
                  src={normalized.instructorObj.avatar}
                  alt={normalized.instructorName}
                  className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#fff6f2] text-xs font-bold text-[#f0440a]">
                  <User className="h-4 w-4" />
                </span>
              )}
              <div>
                <p className="text-xs font-bold text-slate-900 sm:text-sm">
                  {normalized.instructorName}
                </p>
                <p className="text-[11px] text-slate-500">
                  {normalized.instructorObj?.designation ||
                    "KiddoLearn Educator"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstructorBio((prev) => !prev)}
              className="cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
            >
              {showInstructorBio ? "Hide Bio" : "View Profile"}
            </button>
          </div>

          {showInstructorBio && (
            <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">
                {normalized.instructorObj?.experience ||
                  "Experienced Subject Educator"}
              </p>
              <p className="mt-1 leading-relaxed">
                {normalized.instructorObj?.bio ||
                  "Focused on visual clarity, structured chapter walkthroughs, and steady practice mastery."}
              </p>
            </div>
          )}

          {/* Lesson Notes / Resources Tab Bar */}
          <div className="mt-5 flex items-center gap-4 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setActiveNoteTab("notes")}
              className={`cursor-pointer border-b-2 pb-2.5 text-xs font-bold transition sm:text-sm ${
                activeNoteTab === "notes"
                  ? "border-[#f0440a] text-[#f0440a]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Lesson notes
            </button>

            <button
              type="button"
              onClick={() => setActiveNoteTab("resources")}
              className={`inline-flex cursor-pointer items-center gap-1.5 border-b-2 pb-2.5 text-xs font-bold transition sm:text-sm ${
                activeNoteTab === "resources"
                  ? "border-[#f0440a] text-[#f0440a]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Resources</span>
              <span className="rounded-full bg-[#fff6f2] px-2 py-0.5 text-[10px] font-bold text-[#f0440a]">
                {normalized.resourcesList.length}
              </span>
            </button>
          </div>

          {activeNoteTab === "notes" ? (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="headfont text-sm font-bold text-slate-900">
                    In this lesson
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {activeLesson?.description ||
                      normalized.overview ||
                      normalized.description ||
                      "Select a lesson from the curriculum to start watching."}
                  </p>
                </div>

                {activeLesson && (
                  <button
                    type="button"
                    onClick={() => onPlayLesson?.(activeLesson)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    {activeStoppedSeconds > 0
                      ? `Resume ${formatStoppedTimestamp(activeStoppedSeconds)}`
                      : "Play Lesson"}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadNotes}
                className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#f0440a] hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                Download lesson notes.txt
              </button>
            </div>
          ) : normalized.resourcesList.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 text-center text-xs text-slate-400">
              No course resources attached yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {normalized.resourcesList.map((res) => {
                const isLink = res.type === "LINK";
                return (
                  <li key={res.id}>
                    <a
                      href={res.url || "#"}
                      target={isLink ? "_blank" : undefined}
                      rel={isLink ? "noopener noreferrer" : undefined}
                      onClick={(e) => {
                        if (!res.url || res.url.startsWith("#")) {
                          e.preventDefault();
                          toast.info(`Opening "${res.title}"`);
                        }
                      }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs transition hover:border-[#f0440a]/40 hover:bg-[#fff6f2]/50"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#fff6f2] text-[#f0440a]">
                          {isLink ? (
                            <ExternalLink className="h-3.5 w-3.5" />
                          ) : (
                            <FileText className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">
                            {res.title}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {res.type} • {res.meta}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-slate-400">
                        {isLink ? (
                          <ExternalLink className="h-3.5 w-3.5" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* ================= RIGHT STICKY COLUMN: COURSE CURRICULUM & LOCKED CHAPTERS ================= */}
      <div className="min-w-0 space-y-3 lg:sticky lg:top-6 lg:col-span-5">
        <CourseCurriculumSection
          course={course}
          chapters={chapters}
          onPlayLesson={onPlayLesson}
          quizMap={lessonQuizMap}
          lessonProgressMap={lessonProgressMap}
          userWatchState={{
            activeLessonId: activeLesson?.id,
            watchedIds: progress.watchedIds,
            lessonTimestamps: resumeState.lessons,
            onToggleWatched,
            formatStoppedTimestamp,
            formatLastWatchedTime,
            progressPct: effectiveCourseProgressPct,
          }}
          purchaseState={
            !isEnrolled
              ? {
                  isCourseEnrolled: false,
                  purchasedChapterIds,
                  courseFee,
                  originalFee,
                  compactBundleBar: true,
                  unlockButtonPrefix: "Unlock chapter •",
                  onUnlockChapter,
                  onUnlockCourse,
                }
              : null
          }
        />

        {isEnrolled && courseQuiz && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <HelpCircle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                  Course Final Quiz
                </p>
                <p className="truncate text-xs font-bold text-slate-900">
                  {courseQuiz.title}
                </p>
                <p className="text-[11px] text-slate-500">
                  {courseQuiz.questionsCount} questions
                  {courseQuiz.isCompleted
                    ? ` · Completed (${courseQuiz.bestPercentage ?? 100}%)`
                    : " · Complete to reach 100%"}
                </p>
              </div>
            </div>

            <a
              href={`/student/quizzes/${courseQuiz._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                courseQuiz.isCompleted
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : "bg-[#f0440a] text-white hover:bg-[#cf3607]"
              }`}
            >
              <span>
                {courseQuiz.isCompleted ? "Retake Course Quiz" : "Take Course Quiz"}
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {isEnrolled && effectiveCourseProgressPct >= 100 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">
                <Award className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  100% Course Completed
                </p>
                <p className="truncate text-xs font-bold text-slate-900">
                  Your Completion Certificate is Ready
                </p>
              </div>
            </div>

            <a
              href={`/student/courses/${course.id}/certificate`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <span>View / Download Certificate</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {lockedChapterCount > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f0440a]/20 bg-[#fff6f2] px-4 py-3 text-xs">
            <span className="font-semibold text-slate-700">
              {lockedChapterCount} chapter
              {lockedChapterCount > 1 ? "s" : ""} locked — click to unlock
            </span>
            <button
              type="button"
              onClick={onUnlockCourse}
              className="cursor-pointer font-bold text-[#f0440a] hover:underline"
            >
              Unlock Full Course • ₹{courseFee}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Full course unlocked — lifetime access active
          </div>
        )}

        {isCourseCompleted && onOpenFeedback && (
          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-[#fff8f3] to-white p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#f0440a]">
                  100% Course Completed
                </p>
                <p className="headfont mt-0.5 text-sm font-bold text-slate-900">
                  {myFeedback ? "Thank you for your feedback!" : "Share your experience"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {myFeedback
                    ? `You rated this course ${myFeedback.rating}/5. Feedback can only be submitted once per course.`
                    : "You completed all lessons in this course. Leave your rating and review!"}
                </p>
              </div>
              {myFeedback ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  {myFeedback.rating}/5
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => onOpenFeedback()}
              className={`mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                myFeedback
                  ? "border border-slate-200 bg-white text-slate-800 hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                  : "bg-[#f0440a] text-white shadow-sm hover:bg-[#cf3607]"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{myFeedback ? "View Submitted Feedback" : "Give Feedback"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
