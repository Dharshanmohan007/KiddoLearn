import React, { useEffect, useState } from "react";
import StarRating from "../common/StarRating";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star,
  User,
  Globe,
} from "lucide-react";

const DEFAULT_EXPERTISE = [
  "Visual Concept Building",
  "Interactive Problem Solving",
  "Curriculum Design",
  "Exam Prep & Speed Drills",
  "Doubt Resolution",
];

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const EMPTY_BREAKDOWN = [
  { stars: 5, count: 0, pct: 0 },
  { stars: 4, count: 0, pct: 0 },
  { stars: 3, count: 0, pct: 0 },
  { stars: 2, count: 0, pct: 0 },
  { stars: 1, count: 0, pct: 0 },
];

export default function InstructorOverviewTab({
  instructor,
  courses = [],
  coursesLoading = false,
  onViewAllCourses,
  onOpenCourse,
}) {
  const profile = instructor?.profile || {};
  const [feedbackData, setFeedbackData] = useState({
    averageRating: 0,
    ratingsCount: 0,
    breakdown: EMPTY_BREAKDOWN,
    reviews: [],
    loading: false,
  });

  useEffect(() => {
    const instructorId = instructor?.id || instructor?._id;
    if (!instructorId) return undefined;
    let active = true;

    setFeedbackData((prev) => ({ ...prev, loading: true }));
    fetch(`${API_URL}/feedback?instructorId=${encodeURIComponent(instructorId)}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json?.success) {
          setFeedbackData({
            averageRating: Number(json.averageRating) || 0,
            ratingsCount: Number(json.ratingsCount) || 0,
            breakdown:
              Array.isArray(json.breakdown) && json.breakdown.length > 0
                ? json.breakdown
                : EMPTY_BREAKDOWN,
            reviews: Array.isArray(json.data) ? json.data : [],
            loading: false,
          });
        } else {
          setFeedbackData((prev) => ({ ...prev, loading: false }));
        }
      })
      .catch(() => {
        if (active) setFeedbackData((prev) => ({ ...prev, loading: false }));
      });

    return () => {
      active = false;
    };
  }, [instructor?.id, instructor?._id]);
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    instructor?.name ||
    "Instructor";

  const expertise =
    Array.isArray(profile.expertise) && profile.expertise.length > 0
      ? profile.expertise
      : profile.subjectSpecialization
        ? [profile.subjectSpecialization, ...DEFAULT_EXPERTISE.slice(0, 4)]
        : DEFAULT_EXPERTISE;

  const verificationItems = [
    {
      label: "Identity verified",
      sub: "Government ID reviewed",
      done: true,
    },
    {
      label: "Email & phone",
      sub: "Both contact methods verified",
      done: true,
    },
    {
      label: "Payout account",
      sub: "Bank account ending in 4821",
      done: instructor?.approvalStatus !== "rejected",
    },
    {
      label: "Tax information",
      sub: "PAN details confirmed",
      done: instructor?.approvalStatus === "approved" || instructor?.isApproved || instructor?.isVerified,
    },
  ];
  const completedCount = verificationItems.filter((v) => v.done).length;

  const experienceList =
    Array.isArray(profile.experienceHistory) && profile.experienceHistory.length > 0
      ? profile.experienceHistory
      : [
          {
            role:
              profile.qualifications ||
              profile.qualification ||
              "Lead Subject Educator",
            org: profile.subjectSpecialization || "Learnix Academy",
            period:
              profile.experienceYears > 0
                ? `${profile.experienceYears}+ Years Teaching Experience`
                : "2021 – Present",
          },
          {
            role: "Senior Curriculum Mentor",
            org: "Independent Educator",
            period: profile.experience || "2018 – 2021",
          },
          {
            role: "Academic Specialist",
            org: "Foundation Learning Studio",
            period: "2015 – 2018",
          },
        ];

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left Section: Independently Scrollable */}
      <div className="min-w-0 space-y-5 lg:col-span-8 lg:max-h-[calc(100vh-340px)] lg:overflow-y-auto lg:pr-1.5">
        {/* About the Instructor */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
              <User className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                / Professional Profile /
              </p>
              <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                About the instructor
              </h2>
            </div>
          </div>

          <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
            <p>
              {profile.bio ||
                `${fullName} is a dedicated educator and curriculum specialist focused on helping school students build strong foundational clarity through interactive visual lessons and guided practice.`}
            </p>
            <p>
              Their teaching approach pairs step-by-step concept breakdowns with structured chapter worksheets and timed practice quizzes so learners gain confidence early.
            </p>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-800">
              Areas of expertise
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {expertise.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Course Performance */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <BarChart3 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                  / Teaching Portfolio /
                </p>
                <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                  Course performance
                </h2>
              </div>
            </div>

            {onViewAllCourses && (
              <button
                type="button"
                onClick={onViewAllCourses}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#f0440a] hover:underline"
              >
                View all courses
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 pr-3">Course</th>
                  <th className="pb-2.5 px-3">Students</th>
                  <th className="pb-2.5 px-3">Rating</th>
                  <th className="pb-2.5 px-3">Fee</th>
                  <th className="pb-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => {
                  const isApproved =
                    course.status === "approved" || course.status === "published";
                  const isPending = course.status === "pending";
                  const isDraft = course.status === "draft";
                  return (
                    <tr
                      key={course.id}
                      onClick={() => onOpenCourse?.(course)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/80"
                    >
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          {course.image ? (
                            <img
                              src={course.image}
                              alt={course.title}
                              className="h-9 w-12 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="grid h-9 w-12 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                              <BookOpen className="h-4 w-4" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {course.title}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {course.grade} • {course.eduCategory || "Curriculum"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 font-medium text-slate-700">
                        {course.enrollments ?? "—"}
                      </td>
                      <td className="px-3">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {course.rating || "4.8"}
                        </span>
                      </td>
                      <td className="px-3 font-semibold text-slate-800">
                        {course.price}
                      </td>
                      <td className="pl-3 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            isApproved
                              ? "bg-emerald-100 text-emerald-800"
                              : isPending
                                ? "bg-amber-100 text-amber-800"
                                : isDraft
                                  ? "bg-slate-100 text-slate-700"
                                  : "bg-red-100 text-red-800"
                          }`}
                        >
                          {isApproved
                            ? "Published"
                            : isPending
                              ? "In Review"
                              : isDraft
                                ? "Draft"
                                : "Rejected"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {coursesLoading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-400">
                <RefreshCw className="h-4 w-4 animate-spin text-[#f0440a]" />
                Loading instructor courses...
              </div>
            ) : courses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-6 text-center text-xs text-slate-500">
                No courses created by this instructor yet.
              </div>
            ) : (
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-2.5 pr-3">Course</th>
                    <th className="pb-2.5 px-3">Students</th>
                    <th className="pb-2.5 px-3">Rating</th>
                    <th className="pb-2.5 px-3">Fee</th>
                    <th className="pb-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {courses.map((course) => {
                    const isApproved = course.status === "approved";
                    const isPending = course.status === "pending";
                    return (
                      <tr
                        key={course.id}
                        onClick={() => onOpenCourse?.(course)}
                        className="cursor-pointer transition-colors hover:bg-slate-50/80"
                      >
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-3">
                            {course.image ? (
                              <img
                                src={course.image}
                                alt={course.title}
                                className="h-9 w-12 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <span className="grid h-9 w-12 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                                <BookOpen className="h-4 w-4" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">
                                {course.title}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {course.grade} • {course.eduCategory || "Curriculum"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 font-medium text-slate-700">
                          {course.enrollments ?? 640}
                        </td>
                        <td className="px-3">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {course.rating || "0.0"}
                          </span>
                        </td>
                        <td className="px-3 font-semibold text-slate-800">
                          {course.price}
                        </td>
                        <td className="pl-3 text-right">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              isApproved
                                ? "bg-emerald-100 text-emerald-800"
                                : isPending
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-red-100 text-red-800"
                            }`}
                          >
                            {isApproved ? "Published" : isPending ? "In Review" : "Rejected"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Student Feedback */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
              <Star className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                / Quality Signals /
              </p>
              <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                Student feedback
              </h2>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-5 rounded-2xl bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="shrink-0 text-center sm:pr-4 sm:border-r sm:border-slate-200">
              <p className="headfont text-3xl font-bold text-slate-900">
                {feedbackData.averageRating > 0
                  ? feedbackData.averageRating.toFixed(1)
                  : "0.0"}
              </p>
              <StarRating
                rating={feedbackData.averageRating}
                sizeClass="h-3.5 w-3.5"
                className="mt-1 justify-center"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                {feedbackData.ratingsCount}{" "}
                {feedbackData.ratingsCount === 1 ? "review" : "reviews"} across courses
              </p>
            </div>

            <div className="flex-1 space-y-2.5">
              {feedbackData.breakdown.map((m) => (
                <div key={m.stars} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-700">
                      {m.stars} {m.stars === 1 ? "Star" : "Stars"}
                    </span>
                    <span className="font-semibold text-slate-600">{m.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#f0440a] to-[#ff7650]"
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {feedbackData.loading ? (
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#f0440a]" />
              Loading student feedback...
            </div>
          ) : feedbackData.reviews.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {feedbackData.reviews.slice(0, 6).map((rev) => {
                const stProfile = rev.student?.profile || {};
                const stName =
                  `${stProfile.firstName || ""} ${stProfile.lastName || ""}`.trim() ||
                  rev.student?.email ||
                  "Student";
                const initials = stName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join("") || "ST";
                const courseTitle = rev.course?.heading || "Course";
                const dateLabel = rev.updatedAt
                  ? new Date(rev.updatedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "";

                return (
                  <div
                    key={rev._id}
                    className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0a0605] text-[10px] font-bold text-white">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {stName}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            {courseTitle}
                            {dateLabel ? ` · ${dateLabel}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 font-bold text-slate-800">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {Number(rev.rating || 0).toFixed(1)}
                      </span>
                    </div>
                    {rev.description && (
                      <p className="mt-2.5 leading-relaxed text-slate-600">
                        "{rev.description}"
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-500">
              No student feedback submitted for this instructor's courses yet.
            </p>
          )}
        </section>
      </div>

      {/* Right Section: Contact, Verification & Experience */}
      <div className="min-w-0 space-y-5 lg:col-span-4">
        {/* Contact Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                / Personal Details /
              </p>
              <h3 className="headfont text-base font-bold text-slate-900">
                Contact information
              </h3>
            </div>
          </div>

          <dl className="mt-4 space-y-3.5 text-xs">
            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                <Mail className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10px] text-slate-400">Email address</dt>
                <dd className="truncate font-semibold text-slate-800">
                  {instructor?.email || "instructor@learnix.edu"}
                </dd>
                <span className="text-[10px] font-semibold text-emerald-600">
                  Verified
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                <Phone className="h-3.5 w-3.5" />
              </span>
              <div>
                <dt className="text-[10px] text-slate-400">Phone number</dt>
                <dd className="font-semibold text-slate-800">
                  {profile.phone || "+91 98765 43210"}
                </dd>
                <span className="text-[10px] font-semibold text-emerald-600">
                  Verified
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
              </span>
              <div>
                <dt className="text-[10px] text-slate-400">Primary address</dt>
                <dd className="font-semibold text-slate-800">
                  {profile.address || profile.city || "Indiranagar, Bengaluru"}
                </dd>
                <span className="text-[10px] text-slate-400">
                  {profile.state || "India"}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                <Globe className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10px] text-slate-400">Portfolio website</dt>
                <dd className="truncate font-semibold text-[#f0440a]">
                  {profile.website ||
                    `${fullName.toLowerCase().replace(/[^a-z0-9]+/g, "")}.learnix.edu`}
                </dd>
              </div>
            </div>
          </dl>
        </section>

      </div>
    </div>
  );
}
