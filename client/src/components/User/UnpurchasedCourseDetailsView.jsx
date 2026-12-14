import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Globe,
  Layers,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Target,
  User,
  Users,
} from "lucide-react";
import CustomCourseVideoPlayer from "./CustomCourseVideoPlayer";
import LessonVideoPlayer from "./LessonVideoPlayer";
import CourseCurriculumSection from "../Admin/CourseCurriculumSection";
import UdemyCourseContent from "./UdemyCourseContent";
import { normalizeCourseForDetails } from "../../utils/courseDetailsHelpers";
import { isPrivateLessonVideo } from "../../services/lessonVideoService";
import {
  fetchCourseFeedbackApi,
  isMongoObjectId,
} from "../../services/studentApiService";

const SECTION_TABS = [
  { id: "overview", label: "Overview" },
  { id: "curriculum", label: "Curriculum" },
  { id: "outcomes", label: "Learning Outcomes" },
  { id: "instructor", label: "Instructor" },
  { id: "reviews", label: "Reviews" },
];

const EMPTY_RATING_BREAKDOWN = [5, 4, 3, 2, 1].map((stars) => ({
  stars,
  count: 0,
  pct: 0,
}));

export default function UnpurchasedCourseDetailsView({
  course,
  chapters = [],
  allLessons = [],
  courseFee = 0,
  originalFee = 0,
  purchasedChapterIds = [],
  activeLesson,
  activeVideoUrl,
  isHeroPlaying = false,
  onStartHeroPlayback,
  videoRef,
  activeStoppedSeconds = 0,
  activeStoppedWhen = "",
  onVideoLoadedMetadata,
  onVideoTimeUpdate,
  onVideoPauseOrSeek,
  onVideoEnded,
  onRestartLesson,
  onPlayLesson,
  userWatchState,
  onUnlockChapter,
  onUnlockCourse,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [feedbackData, setFeedbackData] = useState({
    averageRating: null,
    ratingsCount: null,
    breakdown: EMPTY_RATING_BREAKDOWN,
    reviews: [],
  });
  const overviewRef = useRef(null);
  const curriculumRef = useRef(null);
  const outcomesRef = useRef(null);
  const instructorRef = useRef(null);
  const reviewsRef = useRef(null);

  const courseId = course?._id || course?.id || "";

  useEffect(() => {
    if (!isMongoObjectId(courseId)) return undefined;
    let active = true;
    fetchCourseFeedbackApi(courseId)
      .then((res) => {
        if (!active) return;
        setFeedbackData({
          averageRating: res.averageRating,
          ratingsCount: res.ratingsCount,
          breakdown:
            res.breakdown.length > 0 ? res.breakdown : EMPTY_RATING_BREAKDOWN,
          reviews: res.reviews,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [courseId]);

  const normalized = normalizeCourseForDetails(course);
  if (!normalized) return null;

  const languages =
    Array.isArray(normalized.languages) && normalized.languages.length > 0
      ? normalized.languages
      : normalized.language
        ? [normalized.language]
        : [];

  const unlockedSet = new Set(purchasedChapterIds);
  const unlockedChapterCount = chapters.filter((ch) =>
    unlockedSet.has(ch.id)
  ).length;

  const isActiveLessonUnlocked = activeLesson
    ? Boolean(activeLesson.free) ||
      unlockedSet.has(activeLesson.chapterId) ||
      chapters.some(
        (ch) =>
          unlockedSet.has(ch.id) &&
          (ch.lessons || []).some((l) => l.id === activeLesson.id)
      )
    : false;

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    const refMap = {
      overview: overviewRef,
      curriculum: curriculumRef,
      outcomes: outcomesRef,
      instructor: instructorRef,
      reviews: reviewsRef,
    };
    refMap[tabId]?.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const statBoxes = [
    {
      label: "Course Duration",
      value: normalized.duration || "Self-paced",
      icon: Clock,
    },
    {
      label: "Total Lessons",
      value: `${allLessons.length} Lesson${allLessons.length === 1 ? "" : "s"}`,
      icon: BookOpen,
    },
    {
      label: "Course Level",
      value: normalized.grade || normalized.skillLevel || "All Levels",
      icon: BarChart3,
    },
    {
      label: "Language",
      value: languages.length > 0 ? languages.join(", ") : "Not specified",
      icon: Globe,
    },
    {
      label: "Chapters",
      value: `${chapters.length} Module${chapters.length === 1 ? "" : "s"}`,
      icon: Layers,
    },
    {
      label: "Access",
      value: "Full Course Access",
      icon: ShieldCheck,
    },
  ];

  const resolvedAvgRating =
    feedbackData.averageRating !== null
      ? feedbackData.averageRating.toFixed(1)
      : normalized.ratingText || "0.0";
  const resolvedReviewsCount =
    feedbackData.ratingsCount !== null
      ? feedbackData.ratingsCount
      : normalized.reviewsCount || 0;

  const handleHeroPlayClick = () => {
    const firstAccessible =
      chapters
        .flatMap((ch) =>
          (ch.lessons || []).map((lesson) => ({
            ...lesson,
            chapterId: ch.id,
            chapterTitle: ch.title,
            canPlay: Boolean(lesson.free) || unlockedSet.has(ch.id),
          }))
        )
        .find((l) => l.canPlay) || null;

    if (firstAccessible) {
      onStartHeroPlayback?.(firstAccessible);
      return;
    }
    if (chapters[0]) {
      onUnlockChapter?.(chapters[0]);
    } else {
      onUnlockCourse?.();
    }
  };

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
      {/* ================= LEFT MAIN COLUMN (HERO + TABS + SECTIONS) ================= */}
      <div className="min-w-0 space-y-5 lg:col-span-7">
        {/* 1. Hero Video / Preview Player Banner */}
        {isHeroPlaying && activeLesson && isActiveLessonUnlocked ? (
          isPrivateLessonVideo(activeLesson, course) ? (
            <LessonVideoPlayer
              videoId={activeLesson.id || activeLesson._id}
              title={activeLesson.title}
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
          )
        ) : (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0a0605] text-white shadow-sm">
            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={normalized.image}
                alt={normalized.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0605]/85 via-[#0a0605]/25 to-transparent" />

              {/* Top Badges */}
              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                {normalized.grade && (
                  <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0a0605] shadow-xs">
                    {normalized.grade}
                  </span>
                )}
                {normalized.eduCategory && (
                  <span className="rounded-full bg-[#f0440a] px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                    {normalized.eduCategory}
                  </span>
                )}
              </div>

              {/* Center Play Preview Button */}
              <button
                type="button"
                onClick={handleHeroPlayClick}
                aria-label="Play free course preview"
                className="group absolute inset-0 flex cursor-pointer items-center justify-center focus:outline-none"
              >
                <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-[#f0440a] shadow-2xl ring-4 ring-white/25 transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#f0440a] group-hover:text-white">
                  <Play className="ml-1 h-7 w-7 fill-current" />
                </span>
              </button>

              {/* Bottom Hero Caption Bar */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#ff7650]">
                    Course Preview
                  </p>
                  <p className="truncate text-xs font-semibold text-white sm:text-sm">
                    Watch free sample lessons before unlocking full access
                  </p>
                </div>
                <span className="hidden shrink-0 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs sm:inline-flex">
                  {normalized.duration}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* 2. Section Tab Strip (Overview | Curriculum | Learning Outcomes | Instructor | Reviews) */}
        <nav
          aria-label="Course details sections"
          className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white px-3 shadow-xs sm:px-5"
        >
          {SECTION_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSelect(tab.id)}
                className={`shrink-0 cursor-pointer border-b-2 px-3 py-3 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  isActive
                    ? "border-[#f0440a] text-[#f0440a]"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* 3. Course Overview + 6 Stat Cards */}
        <section
          ref={overviewRef}
          className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
            {/* Overview Left */}
            <div className="space-y-3 lg:col-span-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#f0440a]">
                Course Overview
              </p>
              <h1 className="headfont text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
                {normalized.title}
              </h1>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {normalized.overview || normalized.description}
              </p>

              {/* Clickable Full Course Price & Buy CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onUnlockCourse}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Buy Full Course • ₹{courseFee}
                </button>

                <button
                  type="button"
                  onClick={onUnlockCourse}
                  className="inline-flex cursor-pointer items-baseline gap-1.5 rounded-full border border-[#f0440a]/25 bg-[#fff6f2] px-3 py-1.5 text-xs font-bold text-[#f0440a] transition hover:bg-[#ffe8df]"
                  title="Click price to unlock complete course"
                >
                  <span>₹{courseFee}</span>
                  {Number(originalFee) > Number(courseFee) && (
                    <span className="text-[11px] font-medium text-slate-400 line-through">
                      ₹{originalFee}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* 6 Compact Stat Boxes Right (2-col x 3-row matching Reference Image 1) */}
            <div className="grid grid-cols-2 gap-2.5 lg:col-span-6">
              {statBoxes.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#fff6f2] text-[#f0440a]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium text-slate-400">
                        {stat.label}
                      </p>
                      <p className="truncate text-xs font-bold text-slate-900">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Udemy-style Course Content Accordion */}
        <div ref={curriculumRef} className="scroll-mt-6">
          <UdemyCourseContent
            chapters={
              course?.allChapters?.length ? course.allChapters : chapters
            }
            onPreviewLesson={onPlayLesson}
          />
        </div>

        {/* 4b. Dark KiddoLearn "What you'll learn" Card */}
        <section
          ref={outcomesRef}
          className="scroll-mt-6 relative overflow-hidden rounded-2xl bg-[#0a0605] p-5 text-white shadow-sm sm:p-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-52 rounded-full bg-[#ff5a2a]/20 blur-3xl"
          />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#ff5a2a]">
                Learning Outcomes
              </p>
              <h2 className="headfont mt-1 text-lg font-bold text-white sm:text-xl">
                What you&apos;ll learn
              </h2>
            </div>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#ff5a2a]">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>

          <div className="relative mt-4 grid gap-2.5 sm:grid-cols-2">
            {normalized.learningOutcomes.length === 0 ? (
              <p className="text-xs text-white/60 sm:col-span-2">
                No learning outcomes added yet.
              </p>
            ) : (
              normalized.learningOutcomes.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs leading-relaxed text-white/90"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5a2a]" />
                  <span>{item}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 5. Requirements & Who This Course Is For (2-column White Cards) */}
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <ClipboardList className="h-4 w-4" />
              </span>
              <h3 className="headfont text-sm font-bold text-slate-900 sm:text-base">
                Requirements
              </h3>
            </div>
            {normalized.prerequisites.length === 0 ? (
              <p className="mt-3.5 text-xs text-slate-400">
                No prerequisites specified.
              </p>
            ) : (
              <ul className="mt-3.5 space-y-2.5">
                {normalized.prerequisites.map((item, idx) => (
                  <li
                    key={`${item}-${idx}`}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <Target className="h-4 w-4" />
              </span>
              <h3 className="headfont text-sm font-bold text-slate-900 sm:text-base">
                Who this course is for
              </h3>
            </div>
            {normalized.whoThisIsFor.length === 0 ? (
              <p className="mt-3.5 text-xs text-slate-400">
                Open to all learners.
              </p>
            ) : (
              <ul className="mt-3.5 space-y-2.5">
                {normalized.whoThisIsFor.map((item, idx) => (
                  <li
                    key={`${item}-${idx}`}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* 6. Course Instructor Card */}
        <section
          ref={instructorRef}
          className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#f0440a]">
            Course Mentor
          </p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
            {normalized.instructorObj?.avatar ? (
              <img
                src={normalized.instructorObj.avatar}
                alt={normalized.instructorName}
                className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 object-cover"
              />
            ) : (
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#fff6f2] text-[#f0440a]">
                <User className="h-6 w-6" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="headfont text-base font-bold text-slate-900">
                  {normalized.instructorName}
                </h3>
                <span className="rounded-full bg-[#fff6f2] px-2.5 py-0.5 text-[10px] font-bold text-[#f0440a]">
                  Verified Educator
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500">
                {normalized.instructorObj?.designation ||
                  "Subject Matter Expert"}
                {normalized.instructorObj?.experience
                  ? ` • ${normalized.instructorObj.experience}`
                  : ""}
              </p>
              {normalized.instructorObj?.bio && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {normalized.instructorObj.bio}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 7. Student Reviews Card (Matching Reference Image 1) */}
        <section
          ref={reviewsRef}
          className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#f0440a]">
                Student Feedback
              </p>
              <h2 className="headfont mt-0.5 text-lg font-bold text-slate-900 sm:text-xl">
                Loved by young learners
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600">
              <Users className="h-3.5 w-3.5 text-[#f0440a]" />
              {normalized.enrolledCount.toLocaleString("en-IN")} enrolled
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-5 rounded-2xl bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="shrink-0 text-center sm:border-r sm:border-slate-200 sm:pr-5">
              <p className="headfont text-3xl font-extrabold text-slate-900">
                {resolvedAvgRating}
              </p>
              <div className="mt-1 flex items-center justify-center gap-0.5 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.round(Number(resolvedAvgRating) || 0)
                        ? "fill-current text-amber-400"
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                {resolvedReviewsCount.toLocaleString("en-IN")} review
                {resolvedReviewsCount === 1 ? "" : "s"}
              </p>
            </div>

            <div className="flex-1 space-y-2">
              {feedbackData.breakdown.map((row) => (
                <div key={row.stars} className="flex items-center gap-2 text-xs">
                  <span className="flex w-7 shrink-0 items-center gap-1 font-semibold text-slate-700">
                    {row.stars}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#f0440a] to-[#ff7650]"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-[11px] font-medium text-slate-500">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {feedbackData.reviews.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 text-center text-xs text-slate-400">
              No student reviews yet for this course.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {feedbackData.reviews.map((rev) => {
                const profile = rev?.student?.profile || {};
                const reviewerName =
                  `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
                  rev?.student?.email ||
                  "Student";
                const initials = reviewerName
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={rev._id || rev.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0a0605] text-[10px] font-bold text-white">
                          {initials || "ST"}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {reviewerName}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            Enrolled Student
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-slate-800">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {Number(rev.rating || 0).toFixed(1)}
                      </span>
                    </div>
                    {rev.description && (
                      <p className="mt-2.5 leading-relaxed text-slate-600">
                        &ldquo;{rev.description}&rdquo;
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ================= RIGHT STICKY COLUMN: COURSE CURRICULUM ACCORDION ================= */}
      <div className="scroll-mt-6 min-w-0 space-y-3 lg:sticky lg:top-6 lg:col-span-5">
        <CourseCurriculumSection
          course={course}
          chapters={chapters}
          onPlayLesson={onPlayLesson}
          userWatchState={userWatchState}
          purchaseState={{
            isCourseEnrolled: false,
            purchasedChapterIds,
            courseFee,
            originalFee,
            onUnlockChapter,
            onUnlockCourse,
          }}
        />

        {unlockedChapterCount > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-800">
            <span className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {unlockedChapterCount} of {chapters.length} chapters unlocked
            </span>
            <button
              type="button"
              onClick={onUnlockCourse}
              className="cursor-pointer font-bold text-[#f0440a] hover:underline"
            >
              Upgrade to full course →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
