import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  Briefcase,
  AlertCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import GoogleLoginButton from "./GoogleLoginButton";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export const RegisterForm = ({ onSwitchToLogin }) => {
  const { saveAuthSession, getRoleDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "user", // "user" (Student) or "instructor"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Field change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (apiError) setApiError("");
  };

  // Form validation
  const validate = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?[0-9]{7,15}$/.test(formData.phone.replace(/[\s-]/g, ""))) {
      newErrors.phone = "Enter a valid phone number (e.g. 9876543210)";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Direct API call: handleSignup
  const handleSignup = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError("");

    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        role: formData.role,
      };

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Store JWT token under kiddo_key in localStorage
      localStorage.setItem("kiddo_key", data.token);
      saveAuthSession(data.token, data.user);

      if (data.user?.role === "instructor") {
        toast.info("Registration submitted! Account pending admin approval ⏳");
      } else {
        toast.success("Account created successfully! Welcome to KiddoLearn 🚀");
      }

      // Navigate to respective dashboard
      navigate(getRoleDashboardPath(data.user));
    } catch (err) {
      const errorMsg = err.message || "Registration failed. Please check your information.";
      setApiError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-5 text-center sm:text-left">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          Join KiddoLearn 🚀
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Create your account to start learning or teaching.
        </p>
      </div>

      {/* Global Error Banner */}
      {apiError && (
        <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
          <span className="leading-snug">{apiError}</span>
        </div>
      )}

      {/* Role Selector Tabs */}
      <div className="mb-5">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
          I am registering as:
        </label>
        <div className="grid grid-cols-2 gap-2.5 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, role: "user" }))}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              formData.role === "user"
                ? "bg-white text-sky-700 shadow-sm border border-slate-200/60"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <GraduationCap className="w-4 h-4 text-sky-500" />
            <span>Student</span>
          </button>

          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, role: "instructor" }))}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              formData.role === "instructor"
                ? "bg-white text-amber-800 shadow-sm border border-slate-200/60"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Briefcase className="w-4 h-4 text-amber-500" />
            <span>Instructor</span>
          </button>
        </div>

        {formData.role === "instructor" && (
          <p className="mt-2 text-xs text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-center gap-2">
            <span className="text-base">⏳</span>
            <span>
              <strong>Note:</strong> Instructor registrations require Admin Approval before teaching features are activated.
            </span>
          </p>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSignup} className="space-y-3.5">
        {/* Name Fields (First & Last Name) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              First Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First name"
                className={`w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.firstName
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
            </div>
            {errors.firstName && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Last Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last name"
                className={`w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.lastName
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
            </div>
            {errors.lastName && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@email.com"
                className={`w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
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

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                className={`w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.phone
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min. 6 chars"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.password
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-500 font-medium">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border text-slate-800 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.confirmPassword
                    ? "border-red-400 focus:ring-red-200"
                    : "border-slate-200 focus:border-sky-500 focus:ring-sky-200"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-500 font-medium">
                {errors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-3 py-3 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 active:scale-[0.99] shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>
                Register as {formData.role === "instructor" ? "Instructor" : "Student"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-5 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200"></div>
        </div>
        <span className="relative bg-white px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Or sign up with
        </span>
      </div>

      {/* Google Login with Selected Role */}
      <GoogleLoginButton
        role={formData.role}
        onError={(err) => setApiError(err)}
      />

      {/* Switch to Login */}
      <div className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-bold text-sky-600 hover:text-sky-700 underline underline-offset-2 transition-colors cursor-pointer"
        >
          Sign In
        </button>
      </div>
    </div>
  );
};

export default RegisterForm;
