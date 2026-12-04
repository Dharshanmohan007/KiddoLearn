import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import StarRating from "../common/StarRating";
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Play,
  Star,
  Target,
  User,
  Users,
  XCircle,
} from "lucide-react";
import { normalizeCourseForDetails } from "../../utils/courseDetailsHelpers";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const CUT_BOX =
  "[clip-path:polygon(8%_0,100%_0,100%_74%,92%_100%,0_100%,0_26%)]";

const EMPTY_RATING_BREAKDOWN = [
  { stars: 5, pct: 0 },
  { stars: 4, pct: 0 },
  { stars: 3, pct: 0 },
  { stars: 2, pct: 0 },
  { stars: 1, pct: 0 },
];

export default function CourseDetailsSidebarCard({
  course,
  onPreviewClick,
  topMediaSlot = null,
  afterSummarySlot = null,
  hideStatusBadge = false,
  enableAdminInstructorLink = true,
}) {
  const navigate = useNavigate();
  const [showLangTooltip, setShowLangTooltip] = useState(false);
  const langPopoverRef = useRef(null);

  useEffect(() => {
    if (!showLangTooltip) return undefined;
    const handleOutsideClick = (e) => {
      if (
        langPopoverRef.current &&
        !langPopoverRef.current.contains(e.target)
      ) {
        setShowLangTooltip(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showLangTooltip]);

  const normalized = normalizeCourseForDetails(course);
  if (!normalized) return null;

  const isPending = normalized.status === "pending";
  const isApproved = normalized.status === "approved";
  const isRejected = normalized.status === "rejected";
  const isDraft = normalized.status === "draft";

  const languages =
    Array.isArray(normalized.languages) && normalized.languages.length > 0
      ? normalized.languages
      : normalized.language
        ? [normalized.language]
        : ["English", "Hindi", "Tamil"];
  const extraLangsCount = Math.max(0, languages.length - 1);
  const courseResources =
    Array.isArray(course.resources) && course.resources.length > 0
      ? course.resources
      : DEFAULT_COURSE_RESOURCES;
  const learningOutcomes =
    Array.isArray(course.whatYouWillLearn) && course.whatYouWillLearn.length > 0
      ? course.whatYouWillLearn
      : LEARNING_OUTCOMES;
  const courseIncludes =
    Array.isArray(course.courseIncludes) && course.courseIncludes.length > 0
      ? course.courseIncludes
      : COURSE_INCLUDES;
  const prerequisites =
    Array.isArray(course.prerequisites) && course.prerequisites.length > 0
      ? course.prerequisites
      : PREREQUISITES;
  const whoThisIsFor =
    Array.isArray(course.targetAudience) && course.targetAudience.length > 0
      ? course.targetAudience
      : WHO_THIS_IS_FOR;

  const handleInstructorClick = () => {
    if (!enableAdminInstructorLink) return;
    if (normalized.instructorId) {
      navigate(`/admin/users/${normalized.instructorId}`);
      return;
    }
    const fallbackId = normalized.id || "inst-1";
    navigate(`/admin/users/${fallbackId}`, {
      state: {
        instructor: {
          id: fallbackId,
          name: normalized.instructorName,
          email:
            normalized.instructorEmail ||
            `${(normalized.instructorName || "instructor")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, ".")}@learnix.edu`,
          status: "approved",
          isVerified: true,
          createdAt: normalized.createdAt,
        },
      },
    });
  };

  const [feedbackStats, setFeedbackStats] = useState({
    averageRating: null,
    ratingsCount: null,
    breakdown: EMPTY_RATING_BREAKDOWN,
  });

  useEffect(() => {
    if (!course?.id) return undefined;
    let active = true;

    fetch(`${API_URL}/feedback?courseId=${encodeURIComponent(course.id)}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active || !json?.success) return;
        setFeedbackStats({
          averageRating: Number(json.averageRating) || 0,
          ratingsCount: Number(json.ratingsCount) || 0,
          breakdown:
            Array.isArray(json.breakdown) && json.breakdown.length > 0
              ? json.breakdown
              : EMPTY_RATING_BREAKDOWN,
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [course?.id]);

  const displayRating =
    feedbackStats.averageRating !== null
      ? feedbackStats.averageRating > 0
        ? feedbackStats.averageRating.toFixed(1)
        : "0.0"
      : course.rating || "0.0";
  const displayReviews =
    feedbackStats.ratingsCount !== null
      ? feedbackStats.ratingsCount.toLocaleString("en-IN")
      : course.reviews || "0";

  return (
    <div className="min-w-0 space-y-4">
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        {/* Top Media: User Inline Video Slot OR Interactive Preview Thumbnail */}
        {topMediaSlot ? (
          topMediaSlot
        ) : (
          <button
            type="button"
            onClick={onPreviewClick}
            className="group relative block h-48 w-full cursor-pointer overflow-hidden rounded-xl bg-slate-900 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f0440a] sm:h-56 lg:h-[235px]"
            aria-label={`Preview ${normalized.title}`}
          >
            <img
              src={normalized.image}
              alt={normalized.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0605]/85 via-[#0a0605]/25 to-transparent" />
            <div className="absolute left-3 top-3 z-10 flex max-w-[66%] flex-wrap items-center gap-1.5 sm:max-w-[75%] sm:gap-2">
              {normalized.grade && (
                <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#0a0605] shadow-xs sm:text-[11px]">
                  {normalized.grade}
                </span>
              )}
              {normalized.eduCategory && (
                <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#0a0605] shadow-xs sm:text-[11px]">
                  {normalized.eduCategory}
                </span>
              )}
              {normalized.specialization && (
                <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#0a0605] shadow-xs sm:text-[11px]">
                  {normalized.specialization}
                </span>
              )}
            </div>

            {/* Centered Play Button */}
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-white/95 text-[#0a0605] shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#f0440a] group-hover:text-white">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
            </span>

            <span className="absolute inset-x-0 bottom-3 text-center text-xs font-bold tracking-wide text-white drop-shadow-sm">
              Preview this course
            </span>

            {/* Approval Status */}
            {!hideStatusBadge && (
              <div className="absolute right-3 top-3 z-10">
                {isPending && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/95 px-2.5 py-1 text-[11px] font-bold text-amber-800 shadow-xs backdrop-blur-xs">
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    Pending
                  </span>
                )}
                {isApproved && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/95 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-xs backdrop-blur-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Approved
                  </span>
                )}
                {isRejected && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100/95 px-2.5 py-1 text-[11px] font-bold text-red-800 shadow-xs backdrop-blur-xs">
                    <XCircle className="h-3.5 w-3.5 text-red-600" />
                    Rejected
                  </span>
                )}
                {isDraft && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs backdrop-blur-xs">
                    Draft
                  </span>
                )}
              </div>
            )}
          </button>
        )}

        {/* Rating & Enrolled Count Row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-900">
              {normalized.ratingText}
            </span>
            <StarRating rating={displayRating} sizeClass="h-3.5 w-3.5" />
            <span className="text-slate-400">
              ({normalized.reviewsCount.toLocaleString()})
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-600">
            <Users className="h-3.5 w-3.5 text-[#f0440a]" />
            <span className="font-medium">
              {normalized.enrolledCount.toLocaleString("en-IN")} enrolled
            </span>
          </div>
        </div>

        {/* Course Title & Price */}
        <div className="mt-2.5 flex items-start justify-between gap-3">
          <h1 className="headfont text-lg font-bold leading-snug text-slate-900 sm:text-xl">
            {normalized.title}
          </h1>
          <span className="shrink-0 text-lg font-bold text-[#f0440a]">
            {normalized.price}
          </span>
        </div>

        <p className="mb-2 mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
          {normalized.overview || normalized.description}
        </p>

        {isRejected && course.rejectionReason && (
          <div className="mb-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3 text-xs text-red-800">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-bold">Rejection Reason</p>
              <p className="mt-0.5 leading-relaxed text-red-700">
                {course.rejectionReason}
              </p>
            </div>
          </div>
        )}

        <dl className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Instructor</dt>
              <dd>
                {enableAdminInstructorLink ? (
                  <button
                    type="button"
                    onClick={handleInstructorClick}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#f0440a] transition-colors hover:underline"
                    title={`View ${normalized.instructorName} details`}
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>{normalized.instructorName}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#f0440a]">
                    <User className="h-3.5 w-3.5" />
                    <span>{normalized.instructorName}</span>
                  </span>
                )}
              </dd>
            </div>

            <span className="text-slate-300" aria-hidden="true">
              •
            </span>

            <div
              className="relative flex items-center gap-1.5 text-slate-600"
              ref={langPopoverRef}
            >
              <dt className="sr-only">Languages</dt>
              <dd className="flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium text-slate-700">
                  {languages[0]}
                </span>
                {extraLangsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowLangTooltip((prev) => !prev)}
                    aria-expanded={showLangTooltip}
                    className="cursor-pointer rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-[#f0440a]/10 hover:text-[#f0440a]"
                  >
                    +{extraLangsCount} more
                  </button>
                )}
              </dd>

              {showLangTooltip && extraLangsCount > 0 && (
                <div
                  role="tooltip"
                  className="absolute -top-4 left-34 z-20 mt-2 w-max max-w-[220px] rounded bg-[#f0440a]/90 px-3 py-2 text-[11px] font-medium text-white shadow-lg"
                >
                  <p className="leading-relaxed text-white/95">
                    {languages.join(", ")}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-slate-500">
            <dt className="sr-only">Submitted Date</dt>
            <dd className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {new Date(normalized.createdAt).toLocaleDateString()}
              </span>
            </dd>
          </div>
        </dl>

        {/* Optional Role-Specific Action / Progress Bar */}
        {afterSummarySlot && <div className="mb-5">{afterSummarySlot}</div>}

        {/* Dark Learning Outcomes Section */}
        <section className="relative overflow-hidden rounded-2xl bg-[#0a0605] p-5 text-white shadow-sm sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-48 rounded-full bg-[#ff5a2a]/20 blur-3xl"
          />
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#ff5a2a]">
            / Learning Outcomes /
          </p>
          <h2 className="headfont mt-1.5 text-lg font-bold text-white sm:text-xl">
            What students will learn
          </h2>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {normalized.learningOutcomes.length === 0 ? (
              <p className="text-xs text-white/60 sm:col-span-2">
                No learning outcomes added yet.
              </p>
            ) : (
              normalized.learningOutcomes.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-white/85"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5a2a]" />
                  <span>{item}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Course Includes, Prerequisites & Who This Is For */}
        <div className="mt-6 space-y-4">
          <section className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <Layers className="h-4 w-4" />
              </span>
              <h3 className="headfont text-sm font-bold text-slate-900">
                Course Includes
              </h3>
            </div>
            <ul className="mt-3.5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {normalized.courseIncludes.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-center gap-2.5 text-xs text-slate-600"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                  <ClipboardList className="h-4 w-4" />
                </span>
                <h3 className="headfont text-sm font-bold text-slate-900">
                  Prerequisites
                </h3>
              </div>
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
            </section>

            <section className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                  <Target className="h-4 w-4" />
                </span>
                <h3 className="headfont text-sm font-bold text-slate-900">
                  Who This Course Is For
                </h3>
              </div>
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
            </section>
          </div>
        </div>

        {/* Overall Course Resources */}
        <section className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <FileText className="h-4 w-4" />
              </span>
              <h3 className="headfont text-sm font-bold text-slate-900">
                Course Resources
              </h3>
            </div>
            <span className="text-[11px] font-medium text-[#f0440a]">
              {normalized.resourcesList.length} items
            </span>
          </div>

          <ul className="mt-3.5 space-y-2">
            {normalized.resourcesList.length === 0 ? (
              <li className="rounded-xl border border-dashed border-slate-200 bg-white px-3.5 py-4 text-center text-xs text-slate-400">
                No course resources attached yet.
              </li>
            ) : (
              normalized.resourcesList.map((res) => {
                const isLink = res.type === "LINK";
                return (
                  <li key={res.id}>
                    <a
                      href={res.url || "#"}
                      target={isLink ? "_blank" : undefined}
                      rel={isLink ? "noopener noreferrer" : undefined}
                      onClick={(e) => {
                        if (!res.url || res.url.startsWith("#")) e.preventDefault();
                      }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs transition-colors hover:border-[#f0440a]/40 hover:bg-[#f0440a]/[0.03]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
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
              })
            )}
          </ul>
        </section>

        {/* Ratings Summary */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f0440a]">
                / Student Rating /
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="headfont text-2xl font-bold text-slate-900">
                  {normalized.ratingText}
                </span>
                <span className="text-xs text-slate-500">
                  ({normalized.reviewsLabel} reviews)
                </span>
              </div>
            </div>

            <StarRating rating={displayRating} sizeClass="h-3.5 w-3.5" />
          </div>

          <div className="mt-3.5 space-y-2">
            {feedbackStats.breakdown.map((row) => (
              <div key={row.stars} className="flex items-center gap-2 text-xs">
                <span className="flex w-7 shrink-0 items-center gap-1 font-semibold text-slate-700">
                  {row.stars}
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#f0440a] to-[#ff7650]"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-7 shrink-0 text-right text-[11px] font-medium text-slate-500">
                  {row.pct}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
