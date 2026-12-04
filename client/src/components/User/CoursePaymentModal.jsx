import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
  XCircle,
} from "lucide-react";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI / QR", hint: "Instant bank transfer", icon: Smartphone },
  { id: "card", label: "Card", hint: "Visa, Mastercard, RuPay", icon: CreditCard },
  { id: "netbanking", label: "NetBanking", hint: "All major banks", icon: Landmark },
  { id: "mock", label: "Sandbox Wallet", hint: "Simulated test gateway", icon: Wallet },
];

const STATUS_BADGE = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  failed: "border-rose-200 bg-rose-50 text-rose-700",
};

/**
 * Payment-gateway style checkout modal for handling pending, success,
 * and failed/rejected backend transaction states.
 */
export default function CoursePaymentModal({
  open = false,
  transaction = null,
  course = null,
  chapter = null,
  itemType = "course",
  selectedMethod = "upi",
  onSelectMethod,
  submittingAction = null,
  errorMessage = "",
  onPaymentSuccess,
  onPaymentFailure,
  onPaymentPending,
  onRetryPayment,
  onClose,
}) {
  const [upiId, setUpiId] = useState("student@okaxis");

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submittingAction) {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, submittingAction, onClose]);

  if (!open || !transaction) return null;

  const txId = transaction._id || transaction.id;
  const txStatus = String(transaction.status || "pending").toLowerCase();
  const isBusy = Boolean(submittingAction);
  const amount = Number(transaction.amount ?? 0);
  const currency = transaction.currency || "INR";
  const itemTitle =
    itemType === "lesson" && chapter?.title
      ? chapter.title
      : course?.title || course?.heading || "Course Access";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Course Payment Checkout"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gateway Top Banner */}
        <div className="bg-[#0a0605] px-5 py-4 text-white sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ff7650]">
                <Lock className="h-3.5 w-3.5" />
                <span>KiddoLearn Secure Pay</span>
              </div>
              <h2 className="headfont mt-1 truncate text-base font-bold text-white sm:text-lg">
                {itemTitle}
              </h2>
              <p className="mt-0.5 text-[11px] text-white/70">
                {itemType === "lesson"
                  ? `Chapter Unlock · ${course?.title || ""}`
                  : "Complete Course Lifetime Access"}
              </p>
            </div>

            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              aria-label="Close payment modal"
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                Payable Amount ({currency})
              </p>
              <p className="headfont text-2xl font-extrabold text-white">
                ₹{amount.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  STATUS_BADGE[txStatus] || STATUS_BADGE.pending
                }`}
              >
                {txStatus}
              </span>
              <p className="mt-1 font-mono text-[10px] text-white/60">
                {transaction.transactionRef || txId}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 sm:p-6">
          {/* Payment Methods */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Select Payment Method
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                const active = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    disabled={isBusy || txStatus !== "pending"}
                    onClick={() => onSelectMethod?.(method.id)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-[#f0440a] bg-[#fff6f2] text-slate-900 ring-1 ring-[#f0440a]/30"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                        active
                          ? "bg-[#f0440a] text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{method.label}</p>
                      <p className="truncate text-[10px] text-slate-400">
                        {method.hint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMethod === "upi" && txStatus === "pending" && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <label
                htmlFor="checkout-upi-id"
                className="mb-1 block text-[11px] font-bold text-slate-600"
              >
                UPI ID / VPA
              </label>
              <input
                id="checkout-upi-id"
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@upi"
                disabled={isBusy}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-[#f0440a]"
              />
            </div>
          )}

          {/* Error or Rejected Notice */}
          {(errorMessage || txStatus === "failed") && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-bold">
                  {txStatus === "failed"
                    ? "Payment Rejected / Failed"
                    : "Payment Update Notice"}
                </p>
                <p className="mt-0.5 leading-relaxed">
                  {errorMessage ||
                    transaction.failureReason ||
                    "This transaction was marked as failed. Retry to initiate a new payment."}
                </p>
              </div>
            </div>
          )}

          {/* Payment Outcome Action Buttons */}
          {txStatus === "pending" ? (
            <div className="space-y-2.5 pt-1">
              <p className="text-[11px] font-semibold text-slate-500">
                Choose payment outcome to complete this checkout:
              </p>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onPaymentSuccess?.(transaction)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submittingAction === "success" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>
                  {submittingAction === "success"
                    ? "Confirming Payment..."
                    : "Payment Success"}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onPaymentFailure?.(transaction)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submittingAction === "failed" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {submittingAction === "failed"
                      ? "Rejecting..."
                      : "Payment Failure"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onPaymentPending?.(transaction)}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submittingAction === "pending" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {submittingAction === "pending"
                      ? "Saving..."
                      : "Payment Pending"}
                  </span>
                </button>
              </div>
            </div>
          ) : txStatus === "failed" ? (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRetryPayment?.(selectedMethod)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#f0440a] px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607] disabled:opacity-60"
              >
                {submittingAction === "retry" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>Retry Payment</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={onClose}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          ) : null}

          <div className="flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Encrypted checkout powered by KiddoLearn Transactions</span>
          </div>
        </div>
      </div>
    </div>
  );
}
