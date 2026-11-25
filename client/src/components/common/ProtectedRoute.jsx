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
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-sky-50 to-amber-50">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-sky-200 border-t-sky-600 rounded-full animate-spin"></div>
          <div className="absolute text-xl font-bold text-sky-600">🚀</div>
        </div>
        <p className="mt-4 text-sky-900 font-semibold text-base animate-pulse">
          Loading your KiddoLearn space...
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
