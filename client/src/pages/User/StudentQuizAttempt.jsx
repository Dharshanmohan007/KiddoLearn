import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Eye,
  Flame,
  RefreshCw,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import studentMascotImg from "../../assets/User_HI.svg";
import QuizConfettiBlast from "../../components/User/QuizConfettiBlast";
import {
  fetchStudentQuizApi,
  submitQuizAttemptApi,
} from "../../services/quizService";

function isQuestionAnswered(question, answer) {
  if (!question || !answer) return false;
  if (question.type === "single") {
    return (
      answer.selectedOptionIndex !== undefined &&
      answer.selectedOptionIndex !== null
    );
  }
  if (question.type === "multi") {
    return (
      Array.isArray(answer.selectedOptionIndices) &&
      answer.selectedOptionIndices.length > 0
    );
  }
  return Boolean(String(answer.textAnswer || "").trim());
}

function renderBlankPrompt(questionText, answerText, reviewResult) {
  const parts = String(questionText || "").split(/_{2,}/);
  const displayValue = String(answerText || "").trim() || "______";

  const pillClass = reviewResult
    ? reviewResult.isCorrect
      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
      : "border-rose-500 bg-rose-50 text-rose-700"
    : String(answerText || "").trim()
      ? "border-[#f0440a] bg-[#fff2ed] text-[#f0440a]"
      : "border-slate-300 bg-slate-50 text-slate-400";

  if (parts.length <= 1) {
    return (
      <span>
        {questionText}{" "}
        <span
          className={`mx-1 inline-flex min-w-20 items-center justify-center rounded-xl border-2 px-3 py-0.5 text-sm font-bold ${pillClass}`}
        >
          {displayValue}
        </span>
      </span>
    );
  }

  return (
    <>
      {parts.map((part, idx) => (
        <span key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <span
              className={`mx-1.5 inline-flex min-w-24 items-center justify-center rounded-xl border-2 px-3 py-0.5 text-sm font-bold ${pillClass}`}
            >
              {displayValue}
            </span>
          )}
        </span>
      ))}
    </>
  );
}

export default function StudentQuizAttempt() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(Boolean(quizId));
  const [error, setError] = useState("");
  const [quiz, setQuiz] = useState(null);
  const [bestAttempt, setBestAttempt] = useState(null);

  const [answersMap, setAnswersMap] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [viewMode, setViewMode] = useState("question"); // "question" | "complete" | "review"
  const [burstKey, setBurstKey] = useState(0);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!quizId) return undefined;
    let active = true;

    fetchStudentQuizApi(quizId)
      .then((data) => {
        if (!active) return;
        setQuiz(data?.quiz || null);
        setBestAttempt(data?.bestAttempt || null);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load quiz.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [quizId, reloadNonce]);

  const questions = useMemo(() => quiz?.questions || [], [quiz]);
  const totalQuestions = questions.length;
  const activeQuestion = questions[currentIdx] || null;

  const resultByQuestionId = useMemo(
    () => new Map((result?.results || []).map((r) => [String(r.questionId), r])),
    [result]
  );

  const answeredCount = useMemo(
    () =>
      questions.filter((q) => isQuestionAnswered(q, answersMap[q._id])).length,
    [questions, answersMap]
  );

  const correctCount = useMemo(
    () => (result?.results || []).filter((r) => r.isCorrect).length,
    [result]
  );

  const activeAnswer = activeQuestion ? answersMap[activeQuestion._id] : null;
  const activeAnswered = isQuestionAnswered(activeQuestion, activeAnswer);
  const activeQuestionResult = activeQuestion
    ? resultByQuestionId.get(String(activeQuestion._id))
    : null;

  const setSingleAnswer = useCallback((questionId, idx) => {
    setAnswersMap((prev) => ({
      ...prev,
      [questionId]: { questionId, selectedOptionIndex: idx },
    }));
  }, []);

  const toggleMultiAnswer = useCallback((questionId, idx) => {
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
  }, []);

  const setTextAnswer = useCallback((questionId, val) => {
    setAnswersMap((prev) => ({
      ...prev,
      [questionId]: { questionId, textAnswer: val },
    }));
  }, []);

  const handleExitQuiz = useCallback(() => {
    if (typeof window !== "undefined" && window.opener) {
      window.close();
      return;
    }
    if (quiz?.course) {
      navigate(`/student/my-learning/${quiz.course}`);
      return;
    }
    navigate("/student/my-learning");
  }, [navigate, quiz]);

  const handleSubmitQuiz = useCallback(async () => {
    if (!quiz || submitting) return;

    const missing = [];
    const payloadAnswers = [];

    questions.forEach((q, idx) => {
      const ans = answersMap[q._id];
      if (!isQuestionAnswered(q, ans)) {
        missing.push(idx + 1);
      } else if (q.type === "single") {
        payloadAnswers.push({
          questionId: q._id,
          selectedOptionIndex: ans.selectedOptionIndex,
        });
      } else if (q.type === "multi") {
        payloadAnswers.push({
          questionId: q._id,
          selectedOptionIndices: ans.selectedOptionIndices,
        });
      } else {
        payloadAnswers.push({
          questionId: q._id,
          textAnswer: String(ans.textAnswer || "").trim(),
        });
      }
    });

    if (missing.length > 0) {
      const firstMissingIdx = missing[0] - 1;
      setCurrentIdx(firstMissingIdx);
      toast.warn(`Please answer Question ${missing[0]} before submitting.`);
      return;
    }

    try {
      setSubmitting(true);
      const res = await submitQuizAttemptApi(quiz._id, payloadAnswers);
      setResult(res?.data || null);
      setViewMode("complete");
      setBurstKey((k) => k + 1);

      fetchStudentQuizApi(quizId)
        .then((fresh) => {
          if (fresh?.bestAttempt) setBestAttempt(fresh.bestAttempt);
        })
        .catch(() => {});
    } catch (err) {
      toast.error(err.message || "Failed to submit quiz.");
    } finally {
      setSubmitting(false);
    }
  }, [quiz, submitting, questions, answersMap, quizId]);

  const handleContinueQuestion = useCallback(() => {
    if (viewMode === "review") {
      if (currentIdx + 1 < totalQuestions) {
        setCurrentIdx((idx) => idx + 1);
      } else {
        setViewMode("complete");
        setBurstKey((k) => k + 1);
      }
      return;
    }

    if (!activeAnswered) {
      toast.info("Choose or enter an answer to continue.");
      return;
    }

    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx((idx) => idx + 1);
    } else {
      handleSubmitQuiz();
    }
  }, [viewMode, currentIdx, totalQuestions, activeAnswered, handleSubmitQuiz]);

  const handleRetake = () => {
    setResult(null);
    setAnswersMap({});
    setCurrentIdx(0);
    setViewMode("question");
  };

  const handleReviewFromQuestion = (questionIndex = 0) => {
    setCurrentIdx(questionIndex);
    setViewMode("review");
  };

  // Keyboard shortcuts (1-9 for options, Enter to continue) matching reference quiz UX
  useEffect(() => {
    if (loading || error || !activeQuestion || viewMode === "complete") {
      return undefined;
    }
    const onKeyDown = (e) => {
      const targetTag = e.target?.tagName?.toLowerCase();
      if (targetTag === "input" || targetTag === "textarea") {
        if (e.key === "Enter") {
          e.preventDefault();
          handleContinueQuestion();
        }
        return;
      }

      if (viewMode === "question" && activeQuestion.type !== "fill_blank") {
        const num = Number(e.key);
        if (
          Number.isInteger(num) &&
          num >= 1 &&
          num <= (activeQuestion.options || []).length
        ) {
          e.preventDefault();
          if (activeQuestion.type === "single") {
            setSingleAnswer(activeQuestion._id, num - 1);
          } else {
            toggleMultiAnswer(activeQuestion._id, num - 1);
          }
          return;
        }
      }

      if (e.key === "Enter") {
        e.preventDefault();
        handleContinueQuestion();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    loading,
    error,
    activeQuestion,
    viewMode,
    handleContinueQuestion,
    setSingleAnswer,
    toggleMultiAnswer,
  ]);

  const progressPercentage =
    totalQuestions > 0
      ? viewMode === "complete"
        ? 100
        : Math.round(((currentIdx + 1) / totalQuestions) * 100)
      : 0;

  const isReviewMode = viewMode === "review" && Boolean(result);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Top Progress Header matching reference screenshot */}
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3.5 sm:gap-5 sm:px-6">
          <button
            type="button"
            onClick={
              viewMode === "review"
                ? () => setViewMode("complete")
                : handleExitQuiz
            }
            aria-label={
              viewMode === "review" ? "Back to celebration screen" : "Exit quiz"
            }
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
          >
            {viewMode === "review" ? (
              <ArrowLeft className="h-5 w-5" />
            ) : (
              <X className="h-5 w-5" />
            )}
          </button>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                style={{ width: `${progressPercentage}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  isReviewMode
                    ? activeQuestionResult?.isCorrect
                      ? "bg-emerald-500"
                      : "bg-rose-500"
                    : "bg-[#f0440a]"
                }`}
              />
            </div>
            {quiz && totalQuestions > 0 && viewMode !== "complete" && (
              <p className="mt-1 text-center text-[11px] font-medium text-slate-400">
                {isReviewMode
                  ? `Reviewing Question ${currentIdx + 1} of ${totalQuestions}`
                  : `Question ${currentIdx + 1} of ${totalQuestions} (${answeredCount} answered)`}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {quiz && viewMode !== "complete" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f0440a]/20 bg-[#fff2ed] px-2.5 py-1 text-xs font-bold text-[#f0440a]">
                <Flame className="h-3.5 w-3.5 fill-[#f0440a] text-[#f0440a]" />
                {isReviewMode && result
                  ? `${correctCount}/${totalQuestions}`
                  : `${answeredCount}/${totalQuestions}`}
              </span>
            )}
            {viewMode === "complete" && result && (
              <button
                type="button"
                onClick={handleExitQuiz}
                className="cursor-pointer rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      {loading ? (
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-16">
          <img
            src={studentMascotImg}
            alt="KiddoLearn student mascot"
            className="mb-4 h-28 w-24 object-contain"
          />
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <RefreshCw className="h-4 w-4 animate-spin text-[#f0440a]" />
            Loading your quiz...
          </div>
        </main>
      ) : error || !quiz ? (
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <AlertCircle className="mx-auto h-11 w-11 text-rose-500" />
            <h1 className="headfont mt-3 text-lg font-bold text-slate-900">
              {error || "Quiz not found"}
            </h1>
            <p className="mt-1.5 text-xs text-slate-500">
              Make sure you are enrolled in this course and signed in as a student.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setReloadNonce((n) => n + 1);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
              <button
                type="button"
                onClick={handleExitQuiz}
                className="cursor-pointer rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#cf3607]"
              >
                Go Back
              </button>
            </div>
          </div>
        </main>
      ) : viewMode === "complete" && result ? (
        /* ================= FINAL PAGE: PAPER BOOM BLAST CELEBRATION ================= */
        <main className="relative flex flex-1 flex-col items-center justify-between overflow-hidden px-4 py-8 sm:px-6 sm:py-10">
          <QuizConfettiBlast burstKey={burstKey} />

          <div className="relative z-20 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center text-center">
            {/* Student Mascot in Confetti Blast (replacing dragon) */}
            <div className="relative mb-4 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute h-40 w-40 rounded-full bg-gradient-to-tr from-[#f0440a]/20 via-amber-200/35 to-emerald-200/30 blur-xl"
              />
              <img
                src={studentMascotImg}
                alt="Happy KiddoLearn student celebrating"
                className="relative h-44 w-36 object-contain drop-shadow-md sm:h-48 sm:w-40"
              />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f0440a]/20 bg-[#fff2ed] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#f0440a]">
              <Sparkles className="h-3.5 w-3.5" />
              {quiz.scope === "lesson" ? "Lesson Quiz Complete" : "Course Quiz Complete"}
            </span>

            <h1
              className={`headfont mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl ${
                result.passed ? "text-[#f0440a]" : "text-amber-600"
              }`}
            >
              {result.passed ? "Lesson Complete!" : "Nice Effort!"}
            </h1>

            <p className="mt-1.5 max-w-md text-xs text-slate-500 sm:text-sm">
              {quiz.title}
              {result.passed
                ? " — Great job! Your completion has been saved."
                : ` — Score ${result.passingPercentage}% or higher to pass. Review answers below and try again!`}
            </p>

            {/* 3 Summary Cards matching screenshot bottom-accent stat tiles */}
            <div className="mt-7 grid w-full grid-cols-3 gap-3 sm:gap-4">
              {/* Score / Points Card */}
              <div className="overflow-hidden rounded-2xl border-2 border-amber-400 bg-white shadow-xs">
                <div className="px-2 py-3.5 sm:py-4">
                  <p className="headfont text-xl font-extrabold text-slate-900 sm:text-2xl">
                    {result.score}
                    <span className="text-xs font-bold text-slate-400">
                      /{result.maxScore}
                    </span>
                  </p>
                </div>
                <div className="bg-amber-400 px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white">
                  Score
                </div>
              </div>

              {/* Correct Answers Card */}
              <div className="overflow-hidden rounded-2xl border-2 border-[#f0440a] bg-white shadow-xs">
                <div className="px-2 py-3.5 sm:py-4">
                  <p className="headfont text-xl font-extrabold text-slate-900 sm:text-2xl">
                    <span className="text-[#f0440a]">{correctCount}</span>
                    <span className="text-xs font-bold text-slate-400">
                      /{totalQuestions}
                    </span>
                  </p>
                </div>
                <div className="bg-[#f0440a] px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white">
                  Correct
                </div>
              </div>

              {/* Accuracy Card */}
              <div className="overflow-hidden rounded-2xl border-2 border-emerald-500 bg-white shadow-xs">
                <div className="px-2 py-3.5 sm:py-4">
                  <p className="headfont text-xl font-extrabold text-slate-900 sm:text-2xl">
                    {result.percentage}%
                  </p>
                </div>
                <div className="bg-emerald-500 px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white">
                  Accuracy
                </div>
              </div>
            </div>

            {result.enrollment?.progressPercentage !== undefined && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
                <Award className="h-4 w-4 text-emerald-600" />
                Course Progress: {result.enrollment.progressPercentage}%
              </div>
            )}

            {/* Quick Clickable Per-Question Green / Red Breakdown */}
            {/* <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Question Breakdown · Tap any question to view Green/Red feedback
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {questions.map((q, idx) => {
                  const qRes = resultByQuestionId.get(String(q._id));
                  const ok = Boolean(qRes?.isCorrect);
                  return (
                    <button
                      key={q._id}
                      type="button"
                      onClick={() => handleReviewFromQuestion(idx)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold transition hover:scale-105 ${
                        ok
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : "border-rose-500 bg-rose-50 text-rose-700"
                      }`}
                    >
                      {ok ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                      Q{idx + 1}
                    </button>
                  );
                })}
              </div>
            </div> */}
          </div>

          {/* Bottom Action Buttons matching reference celebration screen */}
          <div className="relative z-20 mx-auto mt-8 flex w-full max-w-lg flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleReviewFromQuestion(0)}
              className="inline-flex min-w-[140px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#f0440a] bg-white px-5 py-3 text-xs font-bold uppercase tracking-wide text-[#f0440a] transition hover:bg-[#fff2ed]"
            >
              <Eye className="h-4 w-4" />
              Review Answers
            </button>

            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex min-w-[130px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" />
              Retake Quiz
            </button>

            <button
              type="button"
              onClick={handleExitQuiz}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#f0440a] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#f0440a]/25 transition hover:bg-[#cf3607] sm:w-auto sm:flex-1"
            >
              Continue
            </button>
          </div>
        </main>
      ) : activeQuestion ? (
        /* ================= ONE QUESTION PER PAGE STAGE ================= */
        <>
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
            {/* Mascot + Instruction Header matching Reference Panel 1 & 2 */}
            <div className="mb-6 flex items-center gap-4">
              <img
                src={studentMascotImg}
                alt="Student mascot"
                className="h-16 w-12 shrink-0 object-contain sm:h-20 sm:w-16"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#fff2ed] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                    {quiz.title}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {activeQuestion.points} pt{activeQuestion.points > 1 ? "s" : ""}
                  </span>
                  {bestAttempt && !isReviewMode && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Best: {bestAttempt.percentage}%
                    </span>
                  )}
                </div>

                <h1 className="headfont mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {activeQuestion.type === "fill_blank"
                    ? "Fill in the blank"
                    : activeQuestion.type === "multi"
                      ? "Select all correct answers"
                      : "Select the correct answer"}
                </h1>
              </div>
            </div>

            {/* Question Prompt */}
            <p className="mb-7 max-w-xl text-center text-sm font-medium leading-relaxed text-slate-700 sm:text-base">
              {activeQuestion.type === "fill_blank"
                ? renderBlankPrompt(
                    activeQuestion.questionText,
                    activeAnswer?.textAnswer,
                    isReviewMode ? activeQuestionResult : null
                  )
                : activeQuestion.questionText}
            </p>

            {/* Answer Controls */}
            {activeQuestion.type === "fill_blank" ? (
              <div className="w-full max-w-md space-y-3">
                <input
                  type="text"
                  autoFocus
                  disabled={isReviewMode}
                  value={activeAnswer?.textAnswer || ""}
                  onChange={(e) =>
                    setTextAnswer(activeQuestion._id, e.target.value)
                  }
                  placeholder="Type your answer here..."
                  className={`w-full rounded-2xl border-2 px-4 py-3.5 text-center text-sm font-semibold outline-none transition ${
                    isReviewMode
                      ? activeQuestionResult?.isCorrect
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : "border-rose-500 bg-rose-50 text-rose-800"
                      : "border-slate-200 bg-white text-slate-900 focus:border-[#f0440a] focus:ring-4 focus:ring-[#f0440a]/10"
                  }`}
                />
                {!isReviewMode && (
                  <p className="text-center text-[11px] text-slate-400">
                    Press Enter or click Continue below to proceed.
                  </p>
                )}
              </div>
            ) : (
              <div className="w-full max-w-lg space-y-3">
                {(activeQuestion.options || []).map((optionText, optIdx) => {
                  const isSelected =
                    activeQuestion.type === "single"
                      ? activeAnswer?.selectedOptionIndex === optIdx
                      : (activeAnswer?.selectedOptionIndices || []).includes(
                          optIdx
                        );

                  let cardStyle =
                    "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70";
                  let badgeStyle =
                    "border-slate-200 bg-slate-50 text-slate-500";

                  if (isReviewMode && isSelected) {
                    if (activeQuestionResult?.isCorrect) {
                      cardStyle =
                        "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-[0_2px_0_0_#10b981]";
                      badgeStyle =
                        "border-emerald-500 bg-emerald-500 text-white";
                    } else {
                      cardStyle =
                        "border-rose-500 bg-rose-50 text-rose-900 shadow-[0_2px_0_0_#f43f5e]";
                      badgeStyle = "border-rose-500 bg-rose-500 text-white";
                    }
                  } else if (isSelected) {
                    cardStyle =
                      "border-[#f0440a] bg-[#fff2ed]/75 text-slate-900 shadow-[0_2px_0_0_#f0440a]";
                    badgeStyle = "border-[#f0440a] bg-[#f0440a] text-white";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isReviewMode}
                      onClick={() =>
                        activeQuestion.type === "single"
                          ? setSingleAnswer(activeQuestion._id, optIdx)
                          : toggleMultiAnswer(activeQuestion._id, optIdx)
                      }
                      aria-pressed={isSelected}
                      className={`flex w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                        isReviewMode ? "cursor-default" : "cursor-pointer"
                      } ${cardStyle}`}
                    >
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-xs font-bold transition ${badgeStyle}`}
                      >
                        {optIdx + 1}
                      </span>

                      <span className="flex-1 text-center text-sm font-semibold sm:pr-8">
                        {optionText}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </main>

          {/* Bottom Feedback / Continue Footer Bar matching Reference Screenshots */}
          <footer
            className={`sticky bottom-0 z-20 border-t transition-colors ${
              isReviewMode && activeQuestionResult
                ? activeQuestionResult.isCorrect
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-rose-200 bg-rose-50"
                : "border-slate-100 bg-white"
            }`}
          >
            <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
              {isReviewMode && activeQuestionResult ? (
                <div className="flex items-start gap-2.5">
                  {activeQuestionResult.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  )}
                  <div>
                    <p
                      className={`text-sm font-extrabold ${
                        activeQuestionResult.isCorrect
                          ? "text-emerald-700"
                          : "text-rose-700"
                      }`}
                    >
                      {activeQuestionResult.isCorrect ? "Correct!" : "Incorrect"}
                    </p>
                    {activeQuestionResult.explanation ? (
                      <p
                        className={`mt-0.5 text-xs ${
                          activeQuestionResult.isCorrect
                            ? "text-emerald-700"
                            : "text-rose-700"
                        }`}
                      >
                        {activeQuestionResult.explanation}
                      </p>
                    ) : (
                      !activeQuestionResult.isCorrect && (
                        <p className="mt-0.5 text-xs text-rose-600">
                          Review your choice and retake the quiz anytime to improve.
                        </p>
                      )
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {currentIdx > 0 && (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((idx) => Math.max(0, idx - 1))}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous
                    </button>
                  )}
                </div>
              )}

              <div className="ml-auto flex items-center gap-2.5">
                {isReviewMode && (
                  <button
                    type="button"
                    onClick={() => setViewMode("complete")}
                    className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    Summary
                  </button>
                )}

                <button
                  type="button"
                  disabled={submitting || (!isReviewMode && !activeAnswered)}
                  onClick={handleContinueQuestion}
                  className="inline-flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f0440a] px-6 py-3 text-xs font-bold tracking-wide text-white shadow-md shadow-[#f0440a]/25 transition hover:bg-[#cf3607] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none sm:text-sm"
                >
                  {submitting
                    ? "Checking..."
                    : isReviewMode
                      ? currentIdx + 1 < totalQuestions
                        ? "Continue"
                        : "Finish Review"
                      : currentIdx + 1 < totalQuestions
                        ? "Continue"
                        : "Submit Quiz"}
                </button>
              </div>
            </div>
          </footer>
        </>
      ) : null}
    </div>
  );
}
