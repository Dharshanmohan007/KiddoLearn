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
import { useTheme } from "../context/ThemeContext";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";
import ForgotPasswordForm from "../components/auth/ForgotPasswordForm";
import ThemeToggle from "../components/common/ThemeToggle";
import authBackground from "../assets/login/authbg.svg";
import loginIllustration from "../assets/login/login.svg";
import registerIllustration from "../assets/login/signup.svg";
import forgotIllustration from "../assets/login/forgot.svg";

export const AuthPage = () => {
  // Active host view: 'login' | 'register' | 'forgot'
  const [view, setView] = useState(() =>
    new URLSearchParams(window.location.search).get("view") === "forgot"
      ? "forgot"
      : "login",
  );
  const { user, token, getRoleDashboardPath } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = "light";
    return () => {
      root.dataset.theme = theme;
    };
  }, [theme]);
  const promoContent = {
    login: {
      image: loginIllustration,
      alt: "A student celebrating with a book and diploma",
      title: "Every Day is a Chance to",
      highlight: "Learn New",
      description:
        "Your learning journey continues here. Sign in to explore new lessons, track your progress, and achieve more every day.",
    },
    register: {
      image: registerIllustration,
      alt: "A student ready to begin learning",
      title: "Your Learning Journey",
      highlight: "Starts Here",
      description:
        "Create your account to discover new lessons, build skills, and celebrate every step forward.",
    },
    forgot: {
      image: forgotIllustration,
      alt: "A student recovering their account",
      title: "A Fresh Start is",
      highlight: "Just Ahead",
      description:
        "Reset your password and get back to learning. We’ll help you return to your account securely.",
    },
  }[view];

  // If already authenticated, redirect to appropriate dashboard
  useEffect(() => {
    if (token && user && view !== "forgot") {
      navigate(getRoleDashboardPath(user), { replace: true });
    }
  }, [token, user, navigate, getRoleDashboardPath, view]);

  return (
    <div
      className="min-h-screen flex flex-col justify-between selection:bg-indigo-500 selection:text-white bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${authBackground})` }}
    >
      {/* <div className="absolute right-4 top-4 z-10"><ThemeToggle /></div> */}
      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6">
        <div className="w-full relative max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Platform Branding & Feature Showcase */}
          <div className=" lg:col-span-6  hidden lg:block ">
            <img
              src={promoContent.image}
              alt={promoContent.alt}
              className="absolute bottom-0 left-60 w-[40%] -translate-x-1/2 object-contain"
              style={{
                maskImage:
                  "linear-gradient(to bottom, #000 78%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, #000 78%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 hidden lg:block">
            <h1 className="headfont text-[#FFFFFF] text-4xl font-semibold w-[70%]">
              {promoContent.title}{" "}
              <span className="text-[#FDE68A]">{promoContent.highlight}</span>
            </h1>
            <p className="w-[65%] text-[#FFEDD5] text-xs mt-2">
              {promoContent.description}
            </p>
          </div>

          {/* Right Column: Host Container for Login / Register / Forgot Password Forms */}
          <div className="lg:col-span-6 flex justify-center z-20 ">
            <div className="w-full  h-[90vh] overflow-auto flex items-center justify-center bg-white rounded-3xl overflow-auto p-6 sm:p-8 relative">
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
