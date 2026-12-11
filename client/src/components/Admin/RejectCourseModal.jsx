import { useState } from "react";
import { X, XCircle } from "lucide-react";

function RejectCourseModalInner({
  courseTitle = "",
  heading = "Reject Course",
  confirmLabel = "Confirm Reject",
  placeholder = "Explain why this course is being rejected (e.g. incomplete syllabus, blurry thumbnail, audio quality)...",
  loading = false,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Please enter a rejection reason.");
      return;
    }
    onConfirm?.(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 cursor-default"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
              <XCircle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="headfont text-base font-bold text-slate-900">
                {heading}
              </h2>
              {courseTitle && (
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                  {courseTitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <label
            htmlFor="course-reject-reason"
            className="block text-xs font-semibold text-slate-700"
          >
            Rejection Reason <span className="text-red-500">*</span>
          </label>
          <textarea
            id="course-reject-reason"
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError("");
            }}
            placeholder={placeholder}
            className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white sm:text-sm"
          />
          {error && (
            <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-red-700 disabled:opacity-50"
          >
            <XCircle className="h-3.5 w-3.5" />
            {loading ? "Rejecting..." : confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function RejectCourseModal({
  open,
  courseTitle = "",
  heading = "Reject Course",
  confirmLabel = "Confirm Reject",
  placeholder,
  loading = false,
  onClose,
  onConfirm,
}) {
  if (!open) return null;

  return (
    <RejectCourseModalInner
      key={`${heading}-${courseTitle}`}
      courseTitle={courseTitle}
      heading={heading}
      confirmLabel={confirmLabel}
      placeholder={placeholder}
      loading={loading}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
