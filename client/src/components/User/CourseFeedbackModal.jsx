import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Star,
  X,
} from "lucide-react";
import {
  fetchMyFeedbackApi,
  submitCourseFeedbackApi,
} from "../../services/studentApiService";

const MAX_DESCRIPTION_LENGTH = 1000;

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const formatFeedbackDate = (isoString) => {
  if (!isoString) return "";
  try {
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return "";
    return dt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

function FeedbackModalBody({
  course,
  isCompleted,
  existingFeedback,
  checkingExisting,
  onSubmitted,
  onSyncExisting,
  onClose,
}) {
  const courseId = String(course?.id || course?._id || "");
  const hasExisting = Boolean(existingFeedback?._id || existingFeedback?.id);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  const isBusy = submitting || checkingExisting;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [submitting, onClose]);

  const activeStars = hoverRating || rating;
  const trimmedDesc = description.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;
    setValidationError("");

    if (!courseId) {
      setValidationError("Course details could not be resolved.");
      return;
    }

    if (!isCompleted) {
      setValidationError(
        "Complete 100% of this course before submitting feedback."
      );
      return;
    }

    if (hasExisting) {
      setValidationError(
        "You have already submitted feedback for this course. Feedback can only be submitted once per course."
      );
      return;
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setValidationError("Please select a star rating between 1 and 5.");
      return;
    }

    if (trimmedDesc.length > MAX_DESCRIPTION_LENGTH) {
      setValidationError(
        `Feedback description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`
      );
      return;
    }

    setSubmitting(true);
    try {
      // Strictly enforce one-time feedback per course against live backend state
      const myList = await fetchMyFeedbackApi();
      const duplicate = myList.find(
        (item) => String(item?.course?._id || item?.course || "") === courseId
      );
      if (duplicate) {
        onSyncExisting?.(duplicate);
        setValidationError(
          "Feedback can only be submitted once per course. You have already submitted feedback for this course."
        );
        return;
      }

      const result = await submitCourseFeedbackApi({
        courseId,
        rating,
        description: trimmedDesc,
      });

      toast.success(result.message || "Feedback submitted successfully");
      onSubmitted?.(result);
      onClose?.();
    } catch (err) {
      const msg = err?.message || "Failed to submit course feedback.";
      setValidationError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Course Feedback Modal"
      onClick={() => {
        if (!submitting) {
          onClose?.();
        }
      }}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dark Header */}
        <div className="bg-[#0a0605] px-5 py-4 text-white sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ff7650]">
                <Award className="h-3.5 w-3.5" />
                <span>100% Course Completed · Course Feedback</span>
              </div>
              <h2 className="headfont mt-1 truncate text-base font-bold text-white sm:text-lg">
                {course?.title || course?.heading || "Course Feedback"}
              </h2>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => onClose?.()}
              aria-label="Close feedback modal"
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 sm:p-6">
          {checkingExisting ? (
            <div className="flex flex-col items-center justify-center py-10 text-xs text-slate-500">
              <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
              Checking your feedback status for this course...
            </div>
          ) : !isCompleted ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-bold">100% Completion Required</p>
                  <p className="mt-1 leading-relaxed text-amber-800">
                    Finish watching all lessons in this course (100% completed) to unlock and submit course feedback.
                  </p>
                </div>
              </div>
            </div>
          ) : hasExisting ? (
            <div className="space-y-4">
              {/* One-Time Feedback Validation Notice */}
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-bold">
                    Only One Feedback Allowed Per Course
                  </p>
                  <p className="mt-0.5 leading-relaxed text-amber-800">
                    You have already submitted feedback for this course. Feedback is one-time only and cannot be resubmitted.
                  </p>
                </div>
              </div>

              {/* Submitted Feedback Preview */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <Star
                        key={starValue}
                        className={`h-4 w-4 ${
                          starValue <= Number(existingFeedback.rating || 0)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-xs font-bold text-slate-900">
                      {existingFeedback.rating} / 5 ·{" "}
                      {RATING_LABELS[existingFeedback.rating] || "Rated"}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Submitted
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-700">
                  {existingFeedback.description
                    ? `"${existingFeedback.description}"`
                    : "No written comment added."}
                </p>

                {(existingFeedback.updatedAt || existingFeedback.createdAt) && (
                  <p className="mt-2.5 text-[11px] font-medium text-slate-400">
                    Submitted on{" "}
                    {formatFeedbackDate(
                      existingFeedback.updatedAt || existingFeedback.createdAt
                    )}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={() => onClose?.()}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {validationError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Star Rating Picker */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    Overall Course Rating <span className="text-[#f0440a]">*</span>
                  </label>
                  <span className="text-xs font-semibold text-[#f0440a]">
                    {activeStars > 0
                      ? `${activeStars}/5 · ${RATING_LABELS[activeStars] || ""}`
                      : "Select 1 to 5 stars"}
                  </span>
                </div>

                <div
                  className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const filled = starValue <= activeStars;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        disabled={submitting}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onClick={() => {
                          setRating(starValue);
                          setValidationError("");
                        }}
                        aria-label={`Rate ${starValue} star${starValue > 1 ? "s" : ""}`}
                        className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#f0440a]/40 disabled:cursor-not-allowed"
                      >
                        <Star
                          className={`h-7 w-7 transition-colors ${
                            filled
                              ? "fill-amber-400 text-amber-400"
                              : "fill-slate-200 text-slate-300"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feedback Description */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="course-feedback-description"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#f0440a]" />
                    Your Feedback
                  </label>
                  <span
                    className={`text-[11px] font-medium ${
                      trimmedDesc.length > MAX_DESCRIPTION_LENGTH
                        ? "text-rose-600"
                        : "text-slate-400"
                    }`}
                  >
                    {description.length} / {MAX_DESCRIPTION_LENGTH}
                  </span>
                </div>
                <textarea
                  id="course-feedback-description"
                  rows={4}
                  value={description}
                  disabled={submitting}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (validationError) setValidationError("");
                  }}
                  placeholder="Share how this course helped you, what you enjoyed most, or suggestions for improvement..."
                  className="mt-1.5 w-full resize-none rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15 disabled:bg-slate-50"
                />
              </div>

              <p className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                Feedback can only be submitted once per course and cannot be changed after submission.
              </p>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => onClose?.()}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{submitting ? "Submitting..." : "Submit Feedback"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CourseFeedbackModal({
  open = false,
  course = null,
  isCompleted = false,
  existingFeedback = null,
  checkingExisting = false,
  onSubmitted,
  onSyncExisting,
  onClose,
}) {
  if (!open || !course) return null;

  const modalKey = `${course.id || course._id || "course"}-${
    existingFeedback?._id || existingFeedback?.id || "new"
  }-${isCompleted ? "done" : "pending"}`;

  return (
    <FeedbackModalBody
      key={modalKey}
      course={course}
      isCompleted={isCompleted}
      existingFeedback={existingFeedback}
      checkingExisting={checkingExisting}
      onSubmitted={onSubmitted}
      onSyncExisting={onSyncExisting}
      onClose={onClose}
    />
  );
}
