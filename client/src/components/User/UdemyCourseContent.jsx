import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, MonitorPlay, PlayCircle } from "lucide-react";

export default function UdemyCourseContent({
  chapters = [],
  onPreviewLesson,
  showPreview = true,
}) {
  const [expandedSections, setExpandedSections] = useState(() =>
    chapters[0]?.id ? [chapters[0].id] : []
  );

  const totalLectures = useMemo(
    () => chapters.reduce((sum, ch) => sum + (ch.lessons?.length || 0), 0),
    [chapters]
  );

  const allExpanded =
    chapters.length > 0 && expandedSections.length === chapters.length;

  const toggleAllSections = () => {
    if (allExpanded) {
      setExpandedSections([]);
    } else {
      setExpandedSections(chapters.map((ch) => ch.id));
    }
  };

  const toggleSection = (id) => {
    setExpandedSections((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <h2 className="headfont text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
        Course content
      </h2>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <p>
          {chapters.length} {chapters.length === 1 ? "section" : "sections"} •{" "}
          {totalLectures} {totalLectures === 1 ? "lecture" : "lectures"}
        </p>

        {chapters.length > 0 && (
          <button
            type="button"
            onClick={toggleAllSections}
            className="cursor-pointer font-bold text-[#f0440a] transition hover:text-[#cf3607]"
          >
            {allExpanded ? "Collapse all sections" : "Expand all sections"}
          </button>
        )}
      </div>

      {chapters.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
          Course content will appear here once added.
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
          {chapters.map((chapter) => {
            const isOpen = expandedSections.includes(chapter.id);
            const lessons = chapter.lessons || [];
            return (
              <div key={chapter.id} className="bg-white">
                <button
                  type="button"
                  onClick={() => toggleSection(chapter.id)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 bg-slate-50/80 px-4 py-3.5 text-left transition-colors hover:bg-slate-100/80"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-slate-700" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-700" />
                    )}
                    <span className="truncate text-sm font-bold text-slate-900">
                      {chapter.title}
                    </span>
                  </div>

                  <span className="shrink-0 text-xs text-slate-500">
                    {lessons.length}{" "}
                    {lessons.length === 1 ? "lecture" : "lectures"}
                  </span>
                </button>

                {isOpen && (
                  <div className="divide-y divide-slate-100 border-t border-slate-200 bg-white">
                    {lessons.length === 0 ? (
                      <p className="px-6 py-4 text-xs text-slate-400">
                        No lectures in this section yet.
                      </p>
                    ) : (
                      lessons.map((lesson) => (
                        <div key={lesson.id} className="px-4 py-3 sm:px-6">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <MonitorPlay className="h-4 w-4 shrink-0 text-slate-500" />
                              <span
                                className={`truncate text-xs font-medium sm:text-sm ${
                                  showPreview && lesson.free
                                    ? "text-[#f0440a]"
                                    : "text-slate-700"
                                }`}
                              >
                                {lesson.title}
                              </span>
                            </div>

                            {showPreview && lesson.free && (
                              <button
                                type="button"
                                onClick={() => onPreviewLesson?.(lesson)}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold text-[#f0440a] underline-offset-2 hover:underline"
                              >
                                <PlayCircle className="h-3.5 w-3.5" />
                                Preview
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
