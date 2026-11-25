import { AlertCircle, BookOpen } from "lucide-react";
import OnboardingProgress from "./OnboardingProgress";
import OnboardingQuestion from "./OnboardingQuestion";
import OnboardingNavigation from "./OnboardingNavigation";

export const OnboardingLeftPanel = ({
  roleLabel,
  step,
  currentStep,
  totalSteps,
  answers,
  errors,
  apiError,
  isSubmitting,
  submitLabel,
  onAnswerChange,
  onPrevious,
  onNext,
}) => {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="flex h-full flex-col justify-between gap-6"
    >
      <div className="space-y-5">
        {/* Brand header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0440a] text-white shadow-sm shadow-[#f0440a]/25">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="headfont text-lg font-bold tracking-tight text-slate-900">
              Kiddo<span className="text-[#f0440a]">Learn</span>
            </span>
          </div>

          {roleLabel && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#f0440a]">
              {roleLabel} Onboarding
            </span>
          )}
        </div>

        {/* Progress indicator */}
        <OnboardingProgress currentStep={currentStep} totalSteps={totalSteps} />

        {/* Step heading */}
        <h1 className="headfont text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {step.title}
        </h1>

        {/* API error alert */}
        {apiError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
            <div className="leading-snug">{apiError}</div>
          </div>
        )}

        {/* Step questions */}
        <div className="space-y-5">
          {step.questions.map((question) => (
            <OnboardingQuestion
              key={question.id}
              question={question}
              value={answers[question.id]}
              error={errors[question.id]}
              onChange={onAnswerChange}
            />
          ))}
        </div>
      </div>

      {/* Step navigation */}
      <OnboardingNavigation
        currentStep={currentStep}
        totalSteps={totalSteps}
        isSubmitting={isSubmitting}
        submitLabel={submitLabel}
        onPrevious={onPrevious}
        onNext={onNext}
      />
    </form>
  );
};

export default OnboardingLeftPanel;
