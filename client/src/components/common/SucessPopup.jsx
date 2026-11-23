import React from "react";
import { Link } from "react-router-dom";
import successJoy from "../../assets/sucess_joy.svg";

const statusCopy = {
  success: {
    title: "Account Created Successfully!",
    message: "Your KiddoLearn account is ready. Sign in to start exploring and learning.",
    button: "Back to Login",
    destination: "/login",
  },
  passwordChanged: {
    title: "Password Changed Successfully!",
    message: "Your password has been updated. Please sign in with your new password to continue.",
    button: "Back to Login",
    destination: "/login",
  },
  pending: {
    title: "Application Submitted Successfully!",
    message: "Your instructor application is being reviewed. We’ll let you know as soon as there’s an update.",
    button: "Back to Login",
    destination: "/",
  },
};

/** A compact, status-led confirmation card. Copy and destination can be overridden per flow. */
export default function SucessPopup({
  status = "success",
  title,
  message,
  buttonText,
  to,
  onContinue,
}) {
  const copy = statusCopy[status] || statusCopy.success;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="presentation"
    >
      <section
        className="w-full max-w-[420px] rounded-[1.4rem] bg-white px-6 pb-7 pt-5 text-center shadow-2xl shadow-slate-950/25 sm:px-8 sm:pb-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-popup-title"
        aria-live="polite"
      >
        <img
          src={successJoy}
          alt="A happy student celebrating"
          className="mx-auto mb-2 h-52 w-52 object-contain sm:h-66 sm:w-66"
        />
        <h1 id="success-popup-title" className="text-xl font-bold tracking-tight text-[#202124] sm:text-2xl">
          {title || copy.title}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
          {message || copy.message}
        </p>
        <Link
          to={to || copy.destination}
          onClick={onContinue}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#ff4b0b] px-6 text-sm font-semibold text-white shadow-md shadow-orange-200 transition hover:bg-[#e94308] focus:outline-none focus:ring-4 focus:ring-orange-100"
        >
          {buttonText || copy.button}
        </Link>
      </section>
    </div>
  );
}
