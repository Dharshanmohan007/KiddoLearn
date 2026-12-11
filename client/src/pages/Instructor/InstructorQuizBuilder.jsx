import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CheckSquare,
  CircleDot,
  HelpCircle,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Type,
} from "lucide-react";
import {
  deleteQuizApi,
  fetchInstructorCourseQuizzes,
  upsertQuizApi,
} from "../../services/quizService";

function createEmptyQuestion(type = "single") {
  return {
    questionText: "",
    type,
    options: type === "fill_blank" ? [] : ["", ""],
    correctOptionIndex: type === "single" ? 0 : null,
    correctOptionIndices: type === "multi" ? [0] : [],
    correctAnswersText: "",
    points: 1,
    explanation: "",
  };
}

function mapQuizQuestionToForm(q) {
  return {
    questionText: q.questionText || "",
    type: q.type || "single",
    options:
      q.type === "fill_blank"
        ? []
        : Array.isArray(q.options) && q.options.length >= 2
          ? q.options
          : ["", ""],
    correctOptionIndex:
      q.type === "single" ? Number(q.correctOptionIndex ?? 0) : null,
    correctOptionIndices:
      q.type === "multi" && Array.isArray(q.correctOptionIndices)
        ? q.correctOptionIndices
        : [],
    correctAnswersText:
      q.type === "fill_blank" && Array.isArray(q.correctAnswers)
        ? q.correctAnswers.join(", ")
        : "",
    points: Number(q.points) || 1,
    explanation: q.explanation || "",
  };
}

export default function InstructorQuizBuilder() {
  const { courseId, lessonId } = useParams();
  const isLessonQuiz = Boolean(lessonId);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [existingQuizId, setExistingQuizId] = useState(null);
  const [title, setTitle] = useState(
    isLessonQuiz ? "Lesson Quiz" : "Course Final Quiz"
  );
  const [description, setDescription] = useState("");
  const [passingPercentage, setPassingPercentage] = useState(0);
  const [questions, setQuestions] = useState([createEmptyQuestion("single")]);

  useEffect(() => {
    if (!courseId) return undefined;
    let active = true;

    setLoading(true);
    fetchInstructorCourseQuizzes(courseId)
      .then((list) => {
        if (!active) return;
        const match = list.find((q) =>
          isLessonQuiz
            ? String(q.lesson?._id || q.lesson || "") === String(lessonId)
            : q.scope === "course" || !q.lesson
        );

        if (match) {
          setExistingQuizId(match._id);
          setTitle(match.title || (isLessonQuiz ? "Lesson Quiz" : "Course Final Quiz"));
          setDescription(match.description || "");
          setPassingPercentage(Number(match.passingPercentage) || 0);
          setQuestions(
            Array.isArray(match.questions) && match.questions.length > 0
              ? match.questions.map(mapQuizQuestionToForm)
              : [createEmptyQuestion("single")]
          );
        }
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load quiz details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courseId, lessonId, isLessonQuiz]);

  const updateQuestion = (qIdx, patch) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIdx ? { ...q, ...patch } : q))
    );
  };

  const handleTypeChange = (qIdx, nextType) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx) return q;
        return {
          ...q,
          type: nextType,
          options:
            nextType === "fill_blank"
              ? []
              : q.options.length >= 2
                ? q.options
                : ["", ""],
          correctOptionIndex: nextType === "single" ? 0 : null,
          correctOptionIndices: nextType === "multi" ? [0] : [],
          correctAnswersText:
            nextType === "fill_blank" ? q.correctAnswersText || "" : "",
        };
      })
    );
  };

  const handleOptionChange = (qIdx, optIdx, val) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx) return q;
        const nextOpts = q.options.map((o, i) => (i === optIdx ? val : o));
        return { ...q, options: nextOpts };
      })
    );
  };

  const handleAddOption = (qIdx) => {
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === qIdx ? { ...q, options: [...q.options, ""] } : q
      )
    );
  };

  const handleRemoveOption = (qIdx, optIdx) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx || q.options.length <= 2) return q;
        const nextOpts = q.options.filter((_, i) => i !== optIdx);
        let nextSingle = q.correctOptionIndex;
        if (q.type === "single") {
          if (nextSingle === optIdx) nextSingle = 0;
          else if (nextSingle > optIdx) nextSingle -= 1;
        }
        const nextMulti = (q.correctOptionIndices || [])
          .filter((i) => i !== optIdx)
          .map((i) => (i > optIdx ? i - 1 : i));
        return {
          ...q,
          options: nextOpts,
          correctOptionIndex: nextSingle,
          correctOptionIndices: nextMulti,
        };
      })
    );
  };

  const toggleMultiCorrect = (qIdx, optIdx) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIdx) return q;
        const current = q.correctOptionIndices || [];
        const exists = current.includes(optIdx);
        const next = exists
          ? current.filter((i) => i !== optIdx)
          : [...current, optIdx].sort((a, b) => a - b);
        return { ...q, correctOptionIndices: next };
      })
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    const formattedQuestions = questions.map((q) => {
      if (q.type === "fill_blank") {
        const answers = String(q.correctAnswersText || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        return {
          questionText: q.questionText.trim(),
          type: "fill_blank",
          correctAnswers: answers,
          points: Number(q.points) || 1,
          explanation: q.explanation.trim(),
        };
      }
      return {
        questionText: q.questionText.trim(),
        type: q.type,
        options: q.options.map((o) => o.trim()),
        correctOptionIndex:
          q.type === "single" ? Number(q.correctOptionIndex) : undefined,
        correctOptionIndices:
          q.type === "multi" ? q.correctOptionIndices : undefined,
        points: Number(q.points) || 1,
        explanation: q.explanation.trim(),
      };
    });

    try {
      setSaving(true);
      const res = await upsertQuizApi({
        courseId,
        lessonId: isLessonQuiz ? lessonId : null,
        title: title.trim(),
        description: description.trim(),
        passingPercentage: Number(passingPercentage) || 0,
        questions: formattedQuestions,
      });
      setExistingQuizId(res?.data?._id || existingQuizId);
      toast.success(
        existingQuizId ? "Quiz updated successfully!" : "Quiz created successfully!"
      );
    } catch (err) {
      toast.error(err.message || "Failed to save quiz");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!existingQuizId || deleting) return;
    try {
      setDeleting(true);
      await deleteQuizApi(existingQuizId);
      toast.success("Quiz removed (skipped for this lesson/course).");
      setExistingQuizId(null);
      setTitle(isLessonQuiz ? "Lesson Quiz" : "Course Final Quiz");
      setDescription("");
      setPassingPercentage(0);
      setQuestions([createEmptyQuestion("single")]);
    } catch (err) {
      toast.error(err.message || "Failed to remove quiz");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <HelpCircle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#f0440a]">
                  {isLessonQuiz ? "Lesson Quiz Builder" : "Course Final Quiz Builder"}
                </p>
                <h1 className="headfont text-lg font-bold text-slate-900">
                  {existingQuizId ? "Edit Quiz Questions" : "Create New Quiz"}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {existingQuizId && (
                <button
                  type="button"
                  onClick={handleDeleteQuiz}
                  disabled={deleting || saving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deleting ? "Removing..." : "Skip / Remove Quiz"}
                </button>
              )}
              <button
                type="button"
                onClick={() => window.close()}
                className="inline-flex cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close Tab
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-500">
              <RefreshCw className="h-4 w-4 animate-spin text-[#f0440a]" />
              Loading quiz...
            </div>
          ) : (
            <form onSubmit={handleSave} className="mt-5 space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Chapter 1 Quick Check"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#f0440a] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Passing Score (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={passingPercentage}
                    onChange={(e) => setPassingPercentage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#f0440a] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Instructions / Description (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="All questions are mandatory. Read carefully before submitting."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#f0440a] focus:outline-none"
                />
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Questions ({questions.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions((prev) => [...prev, createEmptyQuestion("single")])
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Question
                  </button>
                </div>

                {questions.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        Question {qIdx + 1}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        {[
                          { id: "single", label: "Single Select", icon: CircleDot },
                          { id: "multi", label: "Multi Select", icon: CheckSquare },
                          { id: "fill_blank", label: "Fill in Blank", icon: Type },
                        ].map((t) => {
                          const Icon = t.icon;
                          const active = q.type === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => handleTypeChange(qIdx, t.id)}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                active
                                  ? "bg-[#f0440a] text-white"
                                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              <Icon className="h-3 w-3" />
                              {t.label}
                            </button>
                          );
                        })}

                        <input
                          type="number"
                          min={1}
                          value={q.points}
                          onChange={(e) =>
                            updateQuestion(qIdx, { points: e.target.value })
                          }
                          title="Points"
                          className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-[11px] font-semibold text-slate-800"
                        />

                        {questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setQuestions((prev) =>
                                prev.filter((_, idx) => idx !== qIdx)
                              )
                            }
                            aria-label="Remove question"
                            className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      value={q.questionText}
                      onChange={(e) =>
                        updateQuestion(qIdx, { questionText: e.target.value })
                      }
                      placeholder="Enter your question here..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#f0440a] focus:outline-none"
                    />

                    {q.type === "fill_blank" ? (
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Accepted Answer(s) * (comma-separated for multiple valid answers)
                        </label>
                        <input
                          type="text"
                          required
                          value={q.correctAnswersText}
                          onChange={(e) =>
                            updateQuestion(qIdx, {
                              correctAnswersText: e.target.value,
                            })
                          }
                          placeholder="e.g. New Delhi, Delhi"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#f0440a] focus:outline-none"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-slate-600">
                          {q.type === "single"
                            ? "Options (select the 1 correct answer)"
                            : "Options (check all correct answers)"}
                        </p>
                        {q.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            {q.type === "single" ? (
                              <input
                                type="radio"
                                name={`q-correct-${qIdx}`}
                                checked={q.correctOptionIndex === optIdx}
                                onChange={() =>
                                  updateQuestion(qIdx, {
                                    correctOptionIndex: optIdx,
                                  })
                                }
                                className="h-4 w-4 cursor-pointer accent-[#f0440a]"
                              />
                            ) : (
                              <input
                                type="checkbox"
                                checked={(q.correctOptionIndices || []).includes(
                                  optIdx
                                )}
                                onChange={() => toggleMultiCorrect(qIdx, optIdx)}
                                className="h-4 w-4 cursor-pointer rounded accent-[#f0440a]"
                              />
                            )}
                            <input
                              type="text"
                              required
                              value={opt}
                              onChange={(e) =>
                                handleOptionChange(qIdx, optIdx, e.target.value)
                              }
                              placeholder={`Option ${optIdx + 1}`}
                              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#f0440a] focus:outline-none"
                            />
                            {q.options.length > 2 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveOption(qIdx, optIdx)}
                                className="text-xs text-slate-400 hover:text-rose-600"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleAddOption(qIdx)}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#f0440a] hover:underline"
                        >
                          <Plus className="h-3 w-3" />
                          Add Option
                        </button>
                      </div>
                    )}

                    <input
                      type="text"
                      value={q.explanation}
                      onChange={(e) =>
                        updateQuestion(qIdx, { explanation: e.target.value })
                      }
                      placeholder="Answer explanation shown after student submits (optional)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] text-slate-700 focus:border-[#f0440a] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#f0440a] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#d83a06] disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving Quiz..." : "Save Quiz"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
