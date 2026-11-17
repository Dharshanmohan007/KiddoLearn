import React, { useState } from "react";
import { Clock, ShieldAlert, CheckCircle2, RefreshCw, LogOut, Sparkles } from "lucide-react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border-4 border-amber-300 p-6 md:p-8 text-center overflow-hidden">
        {/* Playful background decorative bubbles */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-100 rounded-full blur-xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-sky-100 rounded-full blur-lg pointer-events-none" />

        {/* Status Badge & Icon */}
        <div className="relative mx-auto mb-5 flex items-center justify-center">
          <div className="w-20 h-20 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner">
            {isRejected ? (
              <ShieldAlert className="w-10 h-10 text-red-500" />
            ) : (
              <Clock className="w-10 h-10 text-amber-600 animate-pulse" />
            )}
          </div>
          <span className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
            {isRejected ? "Declined" : "Pending Approval"}
          </span>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">
          {isRejected
            ? "Application Not Approved"
            : "Waiting for Admin Approval"}
        </h2>

        {/* Description */}
        <p className="mt-3 text-slate-600 text-sm md:text-base leading-relaxed">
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
        <div className="mt-5 p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 text-left flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-normal">
            <span className="font-bold">What happens next?</span> Once approved, you'll instantly unlock:
            classroom creation, live video sessions, homework grading, and grade 1-12 curriculum tools.
          </div>
        </div>

        {/* Real-time Feedback if checked */}
        {feedback && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-semibold ${
              user?.isApproved
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {feedback}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {!user?.isApproved && !isRejected && (
            <button
              onClick={handleRefresh}
              disabled={checking}
              className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 active:scale-95 shadow-md shadow-sky-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
              {checking ? "Checking Status..." : "Check Approval Status"}
            </button>
          )}

          <button
            onClick={logout}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition-all cursor-pointer"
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
