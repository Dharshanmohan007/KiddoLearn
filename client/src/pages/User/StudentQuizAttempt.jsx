import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  Send,
  XCircle,
} from "lucide-react";
import {
  fetchStudentQuizApi,
  submitQuizAttemptApi,
} from "../../services/quizService";

export default function StudentQuizAttempt() {
  const { quizId } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quiz, setQuiz] = useState(null);
  const [bestAttempt, setBestAttempt] = useState(null);

  const [answersMap, setAnswersMap] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [missingNums, setMissingNums] = useState([]);

  const loadQuiz = useCallback(async () => {
    if (!quizId) return;
    try {
      setLoading(true);
      setError("");
      const data = await fetchStudentQuizApi(quizId);
      setQuiz(data?.quiz || null);
      setBestAttempt(data?.bestAttempt || null);
    } catch (err) {
      setError(err.message || "Unable to load quiz.");
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  const setSingleAnswer = (questionId, idx) => {
    setMissingNums([]);
    setAnswersMap((prev) => ({
      ...prev,
      [questionId]: { questionId, selectedOptionIndex: idx },
    }));
  };

  const toggleMultiAnswer = (questionId, idx) => {
    setMissingNums([]);
    setAnswersMap((prev) => {
      const current = prev[questionId]?.selectedOptionIndices || [];
      const exists = current.includes(idx);
      const next = exists
        ? current.filter((i) => i !== idx)
        : [...current, idx].sort((a, b) => a - b);
      return {
        ...prev,
        [questionId]: { questionId, selectedOptionIndices: next },
      };
    });
  };

  const setTextAnswer = (questionId, val) => {
    setMissingNums([]);
    setAnswersMap((prev) => ({
      ...prev,
      [questionId]: { questionId, textAnswer: val },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!quiz || submitting) return;

    const missing = [];
    const payloadAnswers = [];

    (quiz.questions || []).forEach((q, idx) => {
      const ans = answersMap[q._id];
      if (q.type === "single") {
        if (
          ans?.selectedOptionIndex === undefined ||
          ans?.selectedOptionIndex === null
        ) {
          missing.push(idx + 1);
        } else {
          payloadAnswers.push({
            questionId: q._id,
            selectedOptionIndex: ans.selectedOptionIndex,
          });
        }
      } else if (q.type === "multi") {
        if (
          !Array.isArray(ans?.selectedOptionIndices) ||
          ans.selectedOptionIndices.length === 0
        ) {
          missing.push(idx + 1);
        } else {
          payloadAnswers.push({
            questionId: q._id,
            selectedOptionIndices: ans.selectedOptionIndices,
          });
        }
      } else {
        if (!String(ans?.textAnswer || "").trim()) {
          missing.push(idx + 1);
        } else {
          payloadAnswers.push({
            questionId: q._id,
            textAnswer: String(ans.textAnswer).trim(),
          });
        }
      }
    });

    if (missing.length > 0) {
      setMissingNums(missing);
      toast.warn(
        `All questions are mandatory! Please answer question(s): ${missing.join(", ")}`
      );
      return;
    }

    try {
      setSubmitting(true);
      const res = await submitQuizAttemptApi(quiz._id, payloadAnswers);
      setResult(res?.data || null);
      toast.success("Quiz submitted!");
      loadQuiz();
    } catch (err) {
      toast.error(err.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setResult(null);
    setAnswersMap({});
    setMissingNums([]);
  };

  const resultByQuestionId = new Map(
    (result?.results || []).map((r) => [String(r.questionId), r])
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-500">
              <RefreshCw className="h-4 w-4 animate-spin text-[#f0440a]" />
              Loading quiz...
            </div>
          ) : error || !quiz ? (
            <div className="py-12 text-center">
              <AlertCircle className="mx-auto h-9 w-9 text-rose-500" />
              <p className="mt-2 text-sm font-bold text-slate-900">
                {error || "Quiz not found"}
              </p>
              <button
                type="button"
                onClick={() => window.close()}
                className="mt-4 inline-flex cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Close Tab
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                    <HelpCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#f0440a]">
                      {quiz.scope === "lesson" ? "Lesson Quiz" : "Course Final Quiz"} · All Questions Mandatory
                    </p>
                    <h1 className="headfont text-lg font-bold text-slate-900">
                      {quiz.title}
                    </h1>
                    {quiz.description && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {quiz.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {bestAttempt && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                      Best: {bestAttempt.score}/{bestAttempt.maxScore} (
                      {bestAttempt.percentage}%)
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => window.close()}
                    className="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close Tab
                  </button>
                </div>
              </div>

              {result && (
                <div
                  className={`mt-4 rounded-2xl border p-4 ${
                    result.passed
                      ? "border-emerald-200 bg-emerald-50/70"
                      : "border-amber-200 bg-amber-50/70"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Award
                        className={`h-7 w-7 ${
                          result.passed ? "text-emerald-600" : "text-amber-600"
                        }`}
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Your Score: {result.score} / {result.maxScore} (
                          {result.percentage}%)
                        </p>
                        <p className="text-xs text-slate-600">
                          {result.passed
                            ? "Great job! This quiz is marked completed."
                            : `Passing score is ${result.passingPercentage}%. You can retake it below.`}
                          {result.enrollment?.progressPercentage !== undefined &&
                            ` · Course Progress: ${result.enrollment.progressPercentage}%`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRetake}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retake Quiz
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {(quiz.questions || []).map((q, idx) => {
                  const ans = answersMap[q._id];
                  const qRes = resultByQuestionId.get(String(q._id));
                  const isMissing = missingNums.includes(idx + 1);

                  return (
                    <div
                      key={q._id}
                      className={`rounded-2xl border p-4 transition ${
                        isMissing
                          ? "border-rose-300 bg-rose-50/40"
                          : "border-slate-200 bg-slate-50/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 sm:text-sm">
                          <span className="mr-1.5 text-[#f0440a]">
                            Q{idx + 1}.
                          </span>
                          {q.questionText}
                          <span className="ml-1 text-rose-500">*</span>
                        </p>
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 border border-slate-200">
                          {q.type === "single"
                            ? "Single Choice"
                            : q.type === "multi"
                              ? "Multi Choice"
                              : "Fill in Blank"}{" "}
                          · {q.points} pt{q.points > 1 ? "s" : ""}
                        </span>
                      </div>

                      <div className="mt-3 space-y-2">
                        {q.type === "fill_blank" ? (
                          <input
                            type="text"
                            disabled={Boolean(result)}
                            value={ans?.textAnswer || ""}
                            onChange={(e) => setTextAnswer(q._id, e.target.value)}
                            placeholder="Type your answer here..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#f0440a] focus:outline-none disabled:bg-slate-100"
                          />
                        ) : (
                          (q.options || []).map((opt, optIdx) => {
                            const checked =
                              q.type === "single"
                                ? ans?.selectedOptionIndex === optIdx
                                : (ans?.selectedOptionIndices || []).includes(
                                    optIdx
                                  );
                            return (
                              <label
                                key={optIdx}
                                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                                  checked
                                    ? "border-[#f0440a] bg-[#f0440a]/5 font-semibold text-slate-900"
                                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                } ${result ? "cursor-default" : ""}`}
                              >
                                <input
                                  type={q.type === "single" ? "radio" : "checkbox"}
                                  name={`student-q-${q._id}`}
                                  disabled={Boolean(result)}
                                  checked={checked}
                                  onChange={() =>
                                    q.type === "single"
                                      ? setSingleAnswer(q._id, optIdx)
                                      : toggleMultiAnswer(q._id, optIdx)
                                  }
                                  className="h-4 w-4 accent-[#f0440a]"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          })
                        )}
                      </div>

                      {qRes && (
                        <div
                          className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-xs ${
                            qRes.isCorrect
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-rose-50 text-rose-800"
                          }`}
                        >
                          {qRes.isCorrect ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                          )}
                          <div>
                            <span className="font-bold">
                              {qRes.isCorrect ? "Correct!" : "Incorrect."}
                            </span>
                            {qRes.explanation && (
                              <span className="ml-1.5">{qRes.explanation}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {!result && (
                  <div className="flex items-center justify-end border-t border-slate-100 pt-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#f0440a] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#d83a06] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? "Submitting..." : "Submit Quiz"}
                    </button>
                  </div>
                )}
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
