import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * ProtectedRoute: Gated access for authenticated users with role validation
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const {
    user,
    token,
    loading,
    getRoleDashboardPath,
    getOnboardingPath,
    needsOnboarding,
  } = useAuth();
  const location = useLocation();

  // If initial auth token is resolving
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
        <div className="relative flex items-center justify-center">
          <div className="h-16 w-16 rounded-full border-[3px] border-[#f0440a]/20 border-t-[#f0440a] animate-spin" />
          <svg
            viewBox="0 0 32 20"
            className="absolute h-4 w-6 text-[#f0440a]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 20V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11H0Zm18 0V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11h-5Z" />
          </svg>
        </div>
        <p className="mt-4 headfont text-sm font-semibold tracking-wide text-slate-700">
          Loading your Learnix space...
        </p>
      </div>
    );
  }

  // Check if token exists in storage or context
  const hasToken = token || localStorage.getItem("kiddo_key");
  if (!hasToken || !user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Check role restrictions if specified
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleDashboardPath(user)} replace />;
  }

  // Redirect to role onboarding only when backend explicitly flags onboarding incomplete
  const onboardingPath = getOnboardingPath(user);
  if (needsOnboarding(user) && onboardingPath && location.pathname !== onboardingPath) {
    return <Navigate to={onboardingPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
