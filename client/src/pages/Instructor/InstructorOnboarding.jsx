import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import OnboardingFlow from "../../components/common/onboarding/OnboardingFlow";
import SucessPopup from "../../components/common/SucessPopup";
import instructorOnboardingConfig from "../../config/onboarding/instructorOnboarding";
import { submitInstructorOnboarding } from "../../services/onboardingService";
import { useAuth } from "../../context/AuthContext";

export const InstructorOnboarding = () => {
  const { user, setUser, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (payload) => {
    try {
      return await submitInstructorOnboarding(payload);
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
      response?.message || "Your educator profile has been submitted!"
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
        config={instructorOnboardingConfig}
        onSubmitPayload={handleSubmit}
        onSuccess={handleSuccess}
      />

      {completed && (
        <SucessPopup
          status="pending"
          title="Educator Profile Submitted!"
          message="Your teaching details have been saved. Continue to your instructor studio to view your approval status."
          buttonText="Go to Instructor Studio"
          to="/instructor"
          onContinue={() => navigate("/instructor", { replace: true })}
        />
      )}
    </>
  );
};

export default InstructorOnboarding;
