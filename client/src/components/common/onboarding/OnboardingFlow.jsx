import { useState } from "react";
import { toast } from "react-toastify";
import OnboardingLayout from "./OnboardingLayout";
import OnboardingLeftPanel from "./OnboardingLeftPanel";
import OnboardingRightPanel from "./OnboardingRightPanel";

/**
 * Validates a single question definition against its current value.
 */
const validateQuestion = (question, value) => {
  if (!question.required) return "";

  if (question.type === "multiple") {
    if (!Array.isArray(value) || value.length === 0) {
      return question.errorMessage || "Please select at least one option.";
    }
    return "";
  }

  if (question.type === "number") {
    if (value === "" || value === null || value === undefined) {
      return question.errorMessage || "Please enter a valid number.";
    }
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) {
      return question.errorMessage || "Please enter a valid number.";
    }
    if (question.min !== undefined && numeric < question.min) {
      return `Value must be at least ${question.min}.`;
    }
    if (question.max !== undefined && numeric > question.max) {
      return `Value must be ${question.max} or less.`;
    }
    return "";
  }

  if (typeof value !== "string" || value.trim() === "") {
    return question.errorMessage || "This field is required.";
  }

  return "";
};

export const OnboardingFlow = ({
  config,
  initialAnswers = {},
  onSubmitPayload,
  onSuccess,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");

  const steps = config?.steps || [];
  const totalSteps = steps.length;
  const activeStep = steps[currentStep] || { questions: [], rightPanel: {} };

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setErrors((prev) => {
      if (!prev[questionId]) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    if (apiError) setApiError("");
  };

  const validateStepQuestions = (stepIndex) => {
    const step = steps[stepIndex];
    if (!step) return true;

    const stepErrors = {};
    for (const question of step.questions) {
      const errorMsg = validateQuestion(question, answers[question.id]);
      if (errorMsg) {
        stepErrors[question.id] = errorMsg;
      }
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrors }));
      return false;
    }

    return true;
  };

  const handlePrevious = () => {
    if (isSubmitting || currentStep === 0) return;
    setApiError("");
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const handleNextOrSubmit = async () => {
    if (isSubmitting) return;

    if (!validateStepQuestions(currentStep)) {
      return;
    }

    const isLastStep = currentStep >= totalSteps - 1;
    if (!isLastStep) {
      setApiError("");
      setCurrentStep((prev) => Math.min(totalSteps - 1, prev + 1));
      return;
    }

    // Validate all steps before constructing payload
    for (let i = 0; i < totalSteps; i += 1) {
      if (!validateStepQuestions(i)) {
        setCurrentStep(i);
        return;
      }
    }

    setIsSubmitting(true);
    setApiError("");

    try {
      const payload = config.buildPayload(answers);
      const response = await onSubmitPayload(payload);
      if (onSuccess) {
        await onSuccess(response, payload);
      }
    } catch (err) {
      const message =
        err?.message || "Failed to save onboarding details. Please try again.";
      setApiError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <OnboardingLayout
      left={
        <OnboardingLeftPanel
          roleLabel={config.roleLabel}
          step={activeStep}
          currentStep={currentStep}
          totalSteps={totalSteps}
          answers={answers}
          errors={errors}
          apiError={apiError}
          isSubmitting={isSubmitting}
          submitLabel={config.submitLabel || "Finish"}
          onAnswerChange={handleAnswerChange}
          onPrevious={handlePrevious}
          onNext={handleNextOrSubmit}
        />
      }
      right={
        <OnboardingRightPanel
          rightPanel={activeStep.rightPanel}
          currentStep={currentStep}
          totalSteps={totalSteps}
        />
      }
    />
  );
};

export default OnboardingFlow;
