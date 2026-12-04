import React from "react";
import { ArrowUpRight, Clock, RefreshCw, Star } from "lucide-react";

const CUTOUT_FILLET = {
  background:
    "radial-gradient(circle 18px at 0 0, transparent 17.5px, var(--app-surface, #ffffff) 18px)",
};

export default function UserCoursesTab({
  courses = [],
  loading = false,
  onOpenCourse,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
            / Enrolled Learning /
          </p>
          <h2 className="headfont mt-0.5 text-lg font-bold text-slate-900">
            My Courses ({courses.length})
          </h2>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 text-xs text-slate-400">
          <RefreshCw className="mb-2 h-5 w-5 animate-spin text-[#f0440a]" />
          Loading enrolled courses...
        </div>
      ) : courses.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          This student has not enrolled in any courses yet.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => {
            const progressPct = course.progress ?? 0;
            const purchaseType = course.purchaseType || "Full Course";

            return (
              <article
                key={course.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-slate-50 px-4 pt-3 pb-1 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div>
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                    <img
                      src={course.image}
                      alt={course.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#0a0605] shadow-xs">
                      {course.grade}
                    </span>
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 shadow-xs">
                      {purchaseType}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#0a0605]/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                      <Clock className="h-3 w-3 text-white" />
                      {course.duration || "21h"}
                    </span>
                  </div>

                  {/* Rating & Progress row */}
                  <div className="mt-3 flex items-center justify-between gap-1.5 text-xs">
                    <div className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-slate-900">
                        {course.rating}
                      </span>
                      <span className="text-slate-400">({course.reviews})</span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#f0440a]">
                      {progressPct}% completed
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#f0440a] to-[#ff7650]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {/* Title & Instructor */}
                  <h3 className="mt-2 truncate text-base font-semibold leading-snug text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-1 truncate text-xs leading-relaxed text-slate-500">
                    {course.description}
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-600">
                    By {course.instructor}
                  </p>
                </div>

                {/* Bottom row: Paid Amount */}
                <div className="mt-2 flex items-end justify-between gap-2 pb-2 pr-20">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      Amount Paid
                    </p>
                    <span className="text-lg font-bold text-slate-900">
                      {course.amountPaid || course.price}
                    </span>
                  </div>
                </div>

                {/* Bottom-right concave curved cutout */}
                <div className="absolute bottom-0 right-0 z-10 flex h-[70px] w-[70px] items-center justify-center rounded-tl-[34px] bg-white pl-1.5">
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
                    onClick={() => onOpenCourse?.(course)}
                    title="View course details"
                    aria-label={`View details for ${course.title}`}
                    className="group/badge relative mt-1 flex h-[60px] w-[60px] shrink-0 cursor-pointer items-center justify-center rounded-full"
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className="h-full w-full animate-[spin_14s_linear_infinite] text-slate-700/70 transition-colors group-hover/badge:text-[#f0440a]"
                      aria-hidden="true"
                    >
                      <defs>
                        <path
                          id={`user-course-circle-${course.id}`}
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
                      <text className="fill-current text-[9.5px] font-semibold uppercase tracking-[0.2em]">
                        <textPath
                          href={`#user-course-circle-${course.id}`}
                          startOffset="0%"
                        >
                          • VIEW COURSE • DETAILS
                        </textPath>
                      </text>
                    </svg>

                    <span className="absolute grid h-8 w-8 place-items-center rounded-full bg-[#f0440a] text-white shadow-[0_6px_16px_rgba(240,68,10,0.4)] transition-transform duration-300 group-hover/badge:scale-110 group-hover/badge:bg-slate-900">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
