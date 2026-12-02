import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Play,
  RefreshCw,
} from "lucide-react";

export default function CourseCurriculumSection({
  course,
  chapters = [],
  loading = false,
  onPlayLesson,
}) {
  const [expandedIds, setExpandedIds] = useState(() =>
    chapters[0] ? [chapters[0].id] : []
  );

  useEffect(() => {
    if (chapters.length > 0 && expandedIds.length === 0) {
      setExpandedIds([chapters[0].id]);
    }
  }, [chapters]);

  const allExpanded =
    chapters.length > 0 && expandedIds.length === chapters.length;

  const toggleChapter = (id) => {
    setExpandedIds((prev) => (prev.includes(id) ? [] : [id]));
  };

  const toggleAll = () => {
    setExpandedIds(allExpanded ? [] : chapters.map((ch) => ch.id));
  };

  const totalLessons = chapters.reduce(
    (sum, ch) => sum + (ch.lessons?.length || 0),
    0
  );

  return (
    <div className="min-w-0 space-y-5">
      
      {/* Course Curriculum Section Listing (matching Image 1 & 5) */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
              / Structured Learning Path /
            </p>
            <h2 className="mt-1 headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Course Curriculum
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {chapters.length} Chapters • {totalLessons} Lessons •{" "}
              {course?.duration || "21h"} total length
            </p>
          </div>

          
        </div>

        {/* Chapter Accordions */}
        <div className="mt-5 space-y-3">
          {loading && chapters.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/50 py-10 text-xs text-slate-400">
              <RefreshCw className="mb-2 h-5 w-5 animate-spin text-[#f0440a]" />
              Loading curriculum & lessons...
            </div>
          ) : chapters.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <p className="text-xs font-semibold text-slate-700">
                No chapters or videos added yet
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {course?.status === "approved"
                  ? "The instructor can now add chapters and lesson videos."
                  : "Once an admin approves this course, the instructor can add lessons and videos."}
              </p>
            </div>
          ) : (
            chapters.map((chapter) => {
            const isOpen = expandedIds.includes(chapter.id);
            return (
              <div
                key={chapter.id}
                className={`overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors ${
                  isOpen ? "shadow-xs" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleChapter(chapter.id)}
                  aria-expanded={isOpen}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 px-3 py-3 text-left transition-colors sm:gap-3 sm:px-4 sm:py-3.5 ${
                    isOpen ? "bg-slate-100/80" : "bg-white hover:bg-slate-50/80"
                  }`}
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
                        Chapter
                      </p>
                      <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                        {chapter.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 sm:hidden">
                        {chapter.lessons.length} lessons • {chapter.duration}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="hidden text-xs text-slate-500 sm:inline">
                      {chapter.lessons.length} lessons • {chapter.duration}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-[#f0440a]/25 bg-[#f0440a]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#f0440a]">
                      ₹{chapter.price ?? 199}
                    </span>
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-slate-600">
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-white">
                    <ul className="divide-y divide-slate-100">
                      {chapter.lessons.map((lesson) => (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() => onPlayLesson?.(lesson)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 sm:gap-3 sm:px-4 sm:py-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                                  lesson.free
                                    ? "bg-indigo-50 text-[#f0440a]"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {lesson.free ? (
                                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5" />
                                )}
                              </span>

                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Lesson {lesson.number}
                                </p>
                                <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                                  {lesson.title}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5 text-xs">
                              {lesson.free && (
                                <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#f0440a]">
                                  Preview
                                </span>
                              )}
                              <span className="text-slate-500">
                                {lesson.duration}
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>

                    {/* {Array.isArray(chapter.resources) &&
                      chapter.resources.length > 0 && (
                        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f0440a]">
                            Chapter Resources ({chapter.resources.length})
                          </p>
                          <div className="mt-2 grid gap-2 sm:grid-cols-2">
                            {chapter.resources.map((res) => {
                              const isLink = res.type === "LINK";
                              return (
                                <a
                                  key={res.id}
                                  href={res.url || "#"}
                                  target={isLink ? "_blank" : undefined}
                                  rel={
                                    isLink ? "noopener noreferrer" : undefined
                                  }
                                  onClick={(e) => {
                                    if (!res.url || res.url.startsWith("#")) {
                                      e.preventDefault();
                                    }
                                  }}
                                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs transition-colors hover:border-[#f0440a]/40 hover:bg-[#f0440a]/[0.03]"
                                >
                                  <div className="flex min-w-0 items-center gap-2">
                                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                                      {isLink ? (
                                        <ExternalLink className="h-3 w-3" />
                                      ) : (
                                        <FileText className="h-3 w-3" />
                                      )}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="truncate font-semibold text-slate-800">
                                        {res.title}
                                      </p>
                                      <p className="text-[10px] text-slate-400">
                                        {res.type} • {res.meta}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="shrink-0 text-slate-400">
                                    {isLink ? (
                                      <ExternalLink className="h-3 w-3" />
                                    ) : (
                                      <Download className="h-3 w-3" />
                                    )}
                                  </span>
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      )} */}
                  </div>
                )}
              </div>
            );
          })
          )}
        </div>
      </section>

      
    </div>
  );
}
