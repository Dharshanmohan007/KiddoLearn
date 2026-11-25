import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import OnboardingFlow from "../../components/common/onboarding/OnboardingFlow";
import SucessPopup from "../../components/common/SucessPopup";
import userOnboardingConfig from "../../config/onboarding/userOnboarding";
import { submitStudentOnboarding } from "../../services/onboardingService";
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

  const handleSuccess = async (response) => {
    toast.success(
      response?.message || "Your learning preferences have been saved!"
    );

    if (response?.user) {
      setUser(response.user);
    } else if (user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              isOnboarded: true,
              onboardingCompleted: true,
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
