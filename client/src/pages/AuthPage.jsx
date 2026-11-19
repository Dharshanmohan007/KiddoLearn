import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  Award,
  ShieldCheck,
  CheckCircle,
  Star,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";
import ForgotPasswordForm from "../components/auth/ForgotPasswordForm";
import ThemeToggle from "../components/common/ThemeToggle";

export const AuthPage = () => {
  // Active host view: 'login' | 'register' | 'forgot'
  const [view, setView] = useState(() =>
    new URLSearchParams(window.location.search).get("view") === "forgot" ? "forgot" : "login",
  );
  const { user, token, getRoleDashboardPath } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect to appropriate dashboard
  useEffect(() => {
    if (token && user && view !== "forgot") {
      navigate(getRoleDashboardPath(user), { replace: true });
    }
  }, [token, user, navigate, getRoleDashboardPath, view]);

  return (
    <div className="min-h-screen bg-[var(--app-bg)] flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      <div className="absolute right-4 top-4 z-10"><ThemeToggle /></div>
      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Platform Branding & Feature Showcase */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left"></div>

          {/* Right Column: Host Container for Login / Register / Forgot Password Forms */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200/80 p-6 sm:p-8 relative">
              {/* Form Navigation Tabs inside Card */}
              {/* {view !== "forgot" && (
                <div className="flex rounded-2xl bg-slate-100 p-1 mb-6">
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className={`flex-1 py-2 text-center text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                      view === "login"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("register")}
                    className={`flex-1 py-2 text-center text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                      view === "register"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Register
                  </button>
                </div>
              )} */}

              {/* Host Render */}
              {view === "login" && (
                <LoginForm
                  onSwitchToRegister={() => setView("register")}
                  onSwitchToForgot={() => setView("forgot")}
                />
              )}

              {view === "register" && (
                <RegisterForm onSwitchToLogin={() => setView("login")} />
              )}

              {view === "forgot" && (
                <ForgotPasswordForm onSwitchToLogin={() => setView("login")} />
              )}
            </div>
          </div>
        </div>
      </main>

      
    </div>
  );
};

export default AuthPage;
