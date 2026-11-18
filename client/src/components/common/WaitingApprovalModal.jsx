import React, { useState } from "react";
import { Clock3, ShieldAlert, CheckCircle2, RefreshCw, LogOut, Sparkles, MailCheck } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export const WaitingApprovalModal = ({ isOpen, onClose }) => {
  const { user, setUser, logout } = useAuth();
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState("");

  if (!isOpen) return null;

  // Direct API call: Check approval status
  const handleRefresh = async () => {
    setChecking(true);
    setFeedback("");
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success && data.user) {
        setUser(data.user);
        if (data.user.isApproved) {
          const succText = "🎉 Congratulations! Your account has been approved by the Admin!";
          setFeedback(succText);
          toast.success(succText);
        } else {
          const pendText = "Your account is still pending admin approval. Please check back shortly.";
          setFeedback(pendText);
          toast.info(pendText);
        }
      } else {
        const pendText = "Your account is still pending admin approval. Please check back shortly.";
        setFeedback(pendText);
        toast.info(pendText);
      }
    } catch (err) {
      const errText = "Unable to check status right now. Please try again.";
      setFeedback(errText);
      toast.error(errText);
    } finally {
      setChecking(false);
    }
  };

  const isRejected = user?.approvalStatus === "rejected";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="approval-title">
      <div className="relative my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-2xl shadow-slate-950/25 sm:p-9">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-600 via-blue-500 to-emerald-400" />

        {/* Status Badge & Icon */}
        <div className="relative mb-6 mt-2 flex items-center gap-4">
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${isRejected ? "bg-rose-50" : "bg-amber-50"}`}>
            {isRejected ? (
              <ShieldAlert className="h-7 w-7 text-rose-600" />
            ) : (
              <Clock3 className="h-7 w-7 text-amber-600" />
            )}
          </div>
          <span className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${isRejected ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>
            {isRejected ? "Declined" : "Pending Approval"}
          </span>
        </div>

        {/* Title */}
        <h2 id="approval-title" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {isRejected
            ? "Application Not Approved"
            : "Waiting for Admin Approval"}
        </h2>

        {/* Description */}
        <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
          {isRejected ? (
            <>
              Your instructor application was declined by the KiddoLearn administration.
              Please reach out to <strong className="text-slate-800">admin@kiddolearn.com</strong> for questions.
            </>
          ) : (
            <>
              Welcome, <span className="font-semibold text-slate-900">{user?.profile?.firstName || "Teacher"}</span>!
              To ensure safety and maintain top quality for students from 1st to 12th standard,
              instructor accounts require admin approval before accessing teaching and course management tools.
            </>
          )}
        </p>

        {/* Feature Lock Notice */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
          <div className="text-sm leading-6 text-slate-600">
            <span className="font-semibold text-slate-900">What happens next?</span> Our team will review your instructor application. Once approved, your teaching and course tools will be available.
          </div>
        </div>

        {/* Real-time Feedback if checked */}
        {feedback && (
          <div
            className={`mt-4 rounded-xl border p-3 text-sm font-medium ${
              user?.isApproved
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {feedback}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {!user?.isApproved && !isRejected && (
            <button
              onClick={handleRefresh}
              disabled={checking}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:opacity-50 sm:w-auto"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
              {checking ? "Checking Status..." : "Check Approval Status"}
            </button>
          )}

          <button
            onClick={logout}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100 sm:w-auto"
          >
            <LogOut className="w-4 h-4 text-slate-500" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default WaitingApprovalModal;
