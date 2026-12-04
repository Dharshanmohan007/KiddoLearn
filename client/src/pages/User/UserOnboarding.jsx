import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import OnboardingFlow from "../../components/common/onboarding/OnboardingFlow";
import SucessPopup from "../../components/common/SucessPopup";
import userOnboardingConfig from "../../config/onboarding/userOnboarding";
import { submitStudentOnboarding } from "../../services/onboardingService";
import { cacheStudentOnboarding } from "../../services/learningService";
import { useAuth } from "../../context/AuthContext";

export const UserOnboarding = () => {
  const { user, setUser, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (payload) => {
    try {
      return await submitStudentOnboarding(payload);
    } catch (err) {
      if (err?.status === 401) {
        logout();
        navigate("/", { replace: true });
      }
      throw err;
    }
  };

  const handleSuccess = async (response, payload) => {
    toast.success(
      response?.message || "Your learning preferences have been saved!"
    );

    cacheStudentOnboarding(response?.user || user, payload);

    if (response?.user) {
      setUser({
        ...response.user,
        profile: {
          ...response.user.profile,
          grade: response.user.profile?.grade || payload?.grade,
        },
      });
    } else if (user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              isOnboarded: true,
              onboardingCompleted: true,
              profile: {
                ...prev.profile,
                grade: prev.profile?.grade || payload?.grade,
              },
            }
          : prev
      );
      refreshUser({ silent: true });
    }

    setCompleted(true);
  };

  return (
    <>
      <OnboardingFlow
        config={userOnboardingConfig}
        onSubmitPayload={handleSubmit}
        onSuccess={handleSuccess}
      />

      {completed && (
        <SucessPopup
          status="success"
          title="You're All Set!"
          message="Your personalized KiddoLearn profile is ready. Head to your student dashboard to begin learning."
          buttonText="Go to Student Dashboard"
          to="/student"
          onContinue={() => navigate("/student", { replace: true })}
        />
      )}
    </>
  );
};

export default UserOnboarding;
