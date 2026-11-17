import React, { useState } from "react";
import { Mail, KeyRound, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export const ForgotPasswordForm = ({ onSwitchToLogin }) => {
  // Step 1: Request OTP via email
  // Step 2: Verify OTP & set new password
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [devOtp, setDevOtp] = useState("");

  // Direct API call: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setApiError("");
    setSuccessMsg("");

    if (!email.trim()) {
      setErrors({ email: "Email is required" });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrors({ email: "Please enter a valid email address" });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send reset code");
      }

      setSuccessMsg(data.message || "OTP code sent to your email!");
      toast.success(data.message || "OTP code sent to your email!");
      if (data.debugOtp) {
        setDevOtp(data.debugOtp);
        setOtp(data.debugOtp);
      }
      setStep(2);
      setErrors({});
    } catch (err) {
      const errorMsg = err.message || "Unable to send password reset code. Please check your email.";
      setApiError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Direct API call: Reset Password with OTP
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setApiError("");
    setSuccessMsg("");

    const newErrors = {};
    if (!otp.trim()) {
      newErrors.otp = "Enter the 6-digit OTP";
    } else if (otp.trim().length !== 6) {
      newErrors.otp = "OTP must be 6 digits";
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reset password");
      }

      setSuccessMsg(data.message || "Password updated successfully!");
      toast.success(data.message || "Password updated successfully!");
      setTimeout(() => {
        onSwitchToLogin();
      }, 1800);
    } catch (err) {
      const errorMsg = err.message || "Failed to reset password. Please verify the OTP code.";
      setApiError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 text-center sm:text-left">
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </button>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          {step === 1 ? "Forgot Password? 🔑" : "Create New Password 🔒"}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {step === 1
            ? "Enter your registered email address and we'll send a 6-digit OTP code."
            : `Enter the 6-digit code sent to ${email} and choose your new password.`}
        </p>
      </div>

      {/* API Error Notification */}
      {apiError && (
        <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
          <span className="leading-snug">{apiError}</span>
        </div>
      )}

      {/* Success Notification */}
      {successMsg && (
        <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
          <div className="leading-snug">
            <p>{successMsg}</p>
            {devOtp && (
              <p className="mt-1 text-xs text-emerald-700 font-bold">
                (Dev mode OTP code: <span className="underline">{devOtp}</span>)
              </p>
            )}
          </div>
        </div>
      )}

      {/* Step 1: Request OTP Form */}
      {step === 1 && (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Your Registered Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({});
                }}
                placeholder="e.g. learner@kiddolearn.com"
                className={`w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.email
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.email}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3.5 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 active:scale-[0.99] shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Sending OTP...</span>
              </>
            ) : (
              <>
                <span>Send 6-Digit OTP</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* Step 2: Verify OTP & Reset Password */}
      {step === 2 && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          {/* OTP Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                6-Digit Verification Code (OTP)
              </label>
              <button
                type="button"
                onClick={handleRequestOtp}
                disabled={submitting}
                className="text-xs font-bold text-sky-600 hover:text-sky-700 cursor-pointer disabled:opacity-50"
              >
                Resend OTP
              </button>
            </div>
            <div className="relative">
              <KeyRound className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/[^0-9]/g, ""));
                  if (errors.otp) setErrors((prev) => ({ ...prev, otp: "" }));
                }}
                placeholder="123456"
                className={`w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 border text-slate-800 text-lg tracking-widest font-mono placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.otp
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
            </div>
            {errors.otp && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.otp}</p>
            )}
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              New Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: "" }));
                }}
                placeholder="Min. 6 characters"
                className={`w-full pl-11 pr-11 py-3 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.newPassword
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.newPassword}</p>
            )}
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                }}
                placeholder="Re-enter new password"
                className={`w-full pl-11 pr-11 py-3 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.confirmPassword
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Reset Action */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3.5 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 active:scale-[0.99] shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <span>Reset Password & Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordForm;
