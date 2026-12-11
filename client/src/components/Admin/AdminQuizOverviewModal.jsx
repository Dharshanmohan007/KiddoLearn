import {
  CheckCircle2,
  FileText,
  HelpCircle,
  Target,
  X,
} from "lucide-react";

const QUESTION_TYPE_LABELS = {
  single: "Single Choice",
  multi: "Multiple Choice",
  fill_blank: "Fill in the Blank",
};

export default function AdminQuizOverviewModal({
  open,
  quiz,
  chapterTitle = "",
  onClose,
}) {
  if (!open || !quiz) return null;

  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
  const totalPoints = questions.reduce(
    (sum, q) => sum + (Number(q?.points) || 1),
    0
  );
  const passingPct = Number(quiz.passingPercentage) || 0;
  const isCourseQuiz = quiz.scope === "course" || !quiz.lesson;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Quiz overview"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f0440a]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                <HelpCircle className="h-3 w-3" />
                {isCourseQuiz ? "Course Final Quiz" : "Chapter Quiz"}
              </span>
              {!isCourseQuiz && chapterTitle && (
                <span className="truncate rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  {chapterTitle}
                </span>
              )}
            </div>
            <h2 className="headfont mt-1.5 text-lg font-bold text-slate-900 sm:text-xl">
              {quiz.title || "Untitled Quiz"}
            </h2>
            {quiz.description && (
              <p className="mt-1 text-xs text-slate-600">{quiz.description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz overview"
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-2.5 border-b border-slate-100 bg-white px-5 py-3 sm:px-6">
          <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
            <FileText className="h-4 w-4 shrink-0 text-[#f0440a]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Questions
              </p>
              <p className="text-xs font-bold text-slate-900 sm:text-sm">
                {questions.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Total Points
              </p>
              <p className="text-xs font-bold text-slate-900 sm:text-sm">
                {totalPoints}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
            <Target className="h-4 w-4 shrink-0 text-indigo-600" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Pass Score
              </p>
              <p className="text-xs font-bold text-slate-900 sm:text-sm">
                {passingPct}%
              </p>
            </div>
          </div>
        </div>

        {/* Questions List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5 sm:p-6">
          {questions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              No questions found in this quiz.
            </div>
          ) : (
            questions.map((q, idx) => {
              const typeLabel =
                QUESTION_TYPE_LABELS[q.type] || q.type || "Question";
              const points = Number(q.points) || 1;
              const options = Array.isArray(q.options) ? q.options : [];
              const multiSet = new Set(
                Array.isArray(q.correctOptionIndices)
                  ? q.correctOptionIndices
                  : []
              );

              return (
                <div
                  key={q._id || idx}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-900 px-1.5 text-[11px] font-bold text-white">
                        Q{idx + 1}
                      </span>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {typeLabel}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#f0440a]/10 px-2 py-0.5 text-[10px] font-bold text-[#f0440a]">
                      {points} {points === 1 ? "pt" : "pts"}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm font-semibold text-slate-900">
                    {q.questionText}
                  </p>

                  {(q.type === "single" || q.type === "multi") &&
                    options.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {options.map((opt, optIdx) => {
                          const isCorrect =
                            q.type === "single"
                              ? q.correctOptionIndex === optIdx
                              : multiSet.has(optIdx);
                          return (
                            <li
                              key={optIdx}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                                isCorrect
                                  ? "border-emerald-200 bg-emerald-50 font-semibold text-emerald-900"
                                  : "border-slate-100 bg-slate-50/70 text-slate-700"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                                    isCorrect
                                      ? "bg-emerald-600 text-white"
                                      : "bg-slate-200 text-slate-600"
                                  }`}
                                >
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="break-words">{opt}</span>
                              </div>
                              {isCorrect && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Correct
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}

                  {q.type === "fill_blank" && (
                    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        Accepted Answer(s)
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {(Array.isArray(q.correctAnswers)
                          ? q.correctAnswers
                          : []
                        ).map((ans, aIdx) => (
                          <span
                            key={aIdx}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-xs font-semibold text-emerald-800"
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            {ans}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {q.explanation && (
                    <div className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                      <span className="font-semibold text-slate-700">
                        Explanation:{" "}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
