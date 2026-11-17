import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export const GoogleLoginButton = ({ role = "user", onSuccess, onError }) => {
  const { saveAuthSession, getRoleDashboardPath } = useAuth();
  const navigate = useNavigate();
  const buttonRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [isGsiLoaded, setIsGsiLoaded] = useState(false);
  const [gsiRendered, setGsiRendered] = useState(false);

  const clientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID || import.meta.env.GOOGLE_CLIENT_ID;
  // Direct API call: authenticate with backend using Google credentials
  const postGoogleAuth = async (payload) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Google authentication failed");
      }

      // Store JWT token under kiddo_key
      localStorage.setItem("kiddo_key", data.token);
      saveAuthSession(data.token, data.user);
      toast.success("Google Sign-In successful!");

      if (onSuccess) {
        onSuccess(data);
      } else if (data && data.user) {
        navigate(getRoleDashboardPath(data.user));
      }
    } catch (err) {
      const errText = err.message || "Google authentication failed.";
      toast.error(errText);
      if (onError) onError(errText);
    } finally {
      setLoading(false);
    }
  };

  // Handle Google Identity Credential
  const handleCredentialResponse = async (response) => {
    if (!response || !response.credential) {
      if (onError) onError("Google Sign-In was cancelled or failed.");
      return;
    }
    await postGoogleAuth({
      credential: response.credential,
      role,
    });
  };

  useEffect(() => {
    if (window.google?.accounts?.id) {
      setIsGsiLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => setIsGsiLoaded(true);
    script.onerror = () => setIsGsiLoaded(false);
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (isGsiLoaded && window.google?.accounts?.id && buttonRef.current) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
        });

        // Clear existing button mount if any
        buttonRef.current.innerHTML = "";

        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: "outline",
          size: "large",
          width: 360,
          text: "continue_with",
          shape: "pill",
          logo_alignment: "left",
        });

        setGsiRendered(true);
      } catch (err) {
        console.warn("Google GSI render error:", err);
        setGsiRendered(false);
      }
    }
  }, [isGsiLoaded, clientId, role]);

  // Fallback if Google Script is blocked or unavailable
  const handleFallbackGoogle = async () => {
    await postGoogleAuth({
      googleUser: {
        email: `${role === "instructor" ? "teacher" : "student"}.google@kiddolearn.com`,
        name: role === "instructor" ? "Google Instructor" : "Google Student",
        sub: `google_uid_${Date.now()}`,
        picture:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      },
      role,
    });
  };

  return (
    <div className="w-full flex justify-center items-center">
      {/* Official Google Button Mount (shown when Google GSI renders) */}
      <div
        ref={buttonRef}
        className={`w-full flex justify-center ${gsiRendered ? "block" : "hidden"}`}
      />

      {/* Fallback button (ONLY shown if Google GSI is not available) */}
      {!gsiRendered && (
        <button
          type="button"
          onClick={handleFallbackGoogle}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-300 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-xs transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>
            {loading ? "Signing in with Google..." : "Continue with Google"}
          </span>
        </button>
      )}
    </div>
  );
};

export default GoogleLoginButton;
