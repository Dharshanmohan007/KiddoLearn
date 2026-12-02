import React from "react";
import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";

const DEFAULT_INTERESTS = [
  "Mental Maths",
  "Visual Science",
  "Logical Puzzles",
  "Chapter Quizzes",
  "Interactive Labs",
];

const PROGRESS_METRICS = [
  { label: "Video lesson completion", pct: 86 },
  { label: "Chapter quiz accuracy", pct: 91 },
  { label: "Worksheet submissions", pct: 78 },
  { label: "Weekly consistency", pct: 94 },
];

export default function UserOverviewTab({
  student,
  courses = [],
  loading = false,
  onViewAllCourses,
  onOpenCourse,
}) {
  const profile = student?.profile || {};
  const isAllowed = student?.isActive !== false;
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    student?.name ||
    "Student";

  const interests =
    Array.isArray(profile.learningGoals?.favoriteSubjects) &&
    profile.learningGoals.favoriteSubjects.length > 0
      ? profile.learningGoals.favoriteSubjects
      : Array.isArray(profile.interests) && profile.interests.length > 0
        ? profile.interests
        : DEFAULT_INTERESTS;

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left Section: Independently Scrollable */}
      <div className="min-w-0 space-y-5 lg:col-span-8 lg:max-h-[calc(100vh-340px)] lg:overflow-y-auto lg:pr-1.5">
        {/* About the Student */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
              <User className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                / Learner Profile /
              </p>
              <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                About the student
              </h2>
            </div>
          </div>
          

          <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
            <p>
              {profile.bio ||
                `${fullName} is an active Learnix learner exploring structured video chapters, guided practice worksheets, and interactive quizzes tailored to their grade level.`}
            </p>
          </div>

          {/* Academic Summary inside About the Student */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-slate-400">
                  Grade Level
                </p>
                <p className="truncate text-xs font-bold text-slate-800">
                  {profile.grade || profile.gradeLevel || "Std 6 – 8"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-slate-400">Board</p>
                <p className="truncate text-xs font-bold text-slate-800">
                  {profile.board || "CBSE"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                <Award className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-slate-400">
                  Enrolled Courses
                </p>
                <p className="truncate text-xs font-bold text-[#f0440a]">
                  {courses.length} active
                </p>
              </div>
            </div>
          </div>

          {(profile.learningGoals?.primaryGoal ||
            profile.learningPreferences?.learningStyle ||
            profile.learningPreferences?.dailyStudyTime) && (
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
              {profile.learningGoals?.primaryGoal && (
                <span className="rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-100">
                  <strong className="text-slate-800">Goal:</strong>{" "}
                  {profile.learningGoals.primaryGoal}
                </span>
              )}
              {profile.learningPreferences?.learningStyle && (
                <span className="rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-100">
                  <strong className="text-slate-800">Style:</strong>{" "}
                  {profile.learningPreferences.learningStyle}
                </span>
              )}
              {profile.learningPreferences?.dailyStudyTime && (
                <span className="rounded-lg bg-slate-50 px-2.5 py-1 border border-slate-100">
                  <strong className="text-slate-800">Study Time:</strong>{" "}
                  {profile.learningPreferences.dailyStudyTime}
                </span>
              )}
            </div>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-800">
              Learning interests
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {interests.map((tag) => (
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

        {/* Enrolled Courses Summary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                  / Enrolled Learning /
                </p>
                <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                  Course progress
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
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-400">
                <RefreshCw className="h-4 w-4 animate-spin text-[#f0440a]" />
                Loading enrolled courses...
              </div>
            ) : courses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-6 text-center text-xs text-slate-500">
                This student has not enrolled in any courses yet.
              </div>
            ) : (
              <table className="w-full min-w-[500px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-2.5 pr-3">Course</th>
                    <th className="pb-2.5 px-3">Instructor</th>
                    <th className="pb-2.5 px-3">Progress</th>
                    <th className="pb-2.5 px-3">Paid</th>
                    <th className="pb-2.5 pl-3 text-right">Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {courses.map((course) => {
                    const pct = course.progress ?? 0;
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
                                {course.grade} • {course.duration || "Intro"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 font-medium text-slate-700">
                          {course.instructor}
                        </td>
                        <td className="px-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-[#f0440a]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="font-semibold text-slate-700">
                              {pct}%
                            </span>
                          </div>
                        </td>
                        <td className="px-3 font-semibold text-slate-800">
                          {course.amountPaid || course.price}
                        </td>
                        <td className="pl-3 text-right">
                          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                            {course.purchaseType || "Enrolled"}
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

        {/* Learning Activity & Performance */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                / Progress Signals /
              </p>
              <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                Learning performance
              </h2>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-5 rounded-2xl bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="shrink-0 text-center sm:border-r sm:border-slate-200 sm:pr-5">
              <p className="headfont text-3xl font-bold text-slate-900">87%</p>
              <p className="mt-1 text-xs font-semibold text-[#f0440a]">
                Overall Score
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Across {courses.length} enrolled courses
              </p>
            </div>

            <div className="flex-1 space-y-2.5">
              {PROGRESS_METRICS.map((m) => (
                <div key={m.label} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-700">{m.label}</span>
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
        </section>
      </div>

      {/* Right Section: Contact, Account Status & Academic Info */}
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
                  {student?.email || "student@learnix.edu"}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                <Phone className="h-3.5 w-3.5" />
              </span>
              <div>
                <dt className="text-[10px] text-slate-400">Phone number</dt>
                <dd className="font-semibold text-slate-800">
                  {profile.phone || "No phone provided"}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
              </span>
              <div>
                <dt className="text-[10px] text-slate-400">City / Location</dt>
                <dd className="font-semibold text-slate-800">
                  {profile.address || profile.city || "Bengaluru, India"}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        

       
      </div>
    </div>
  );
}
