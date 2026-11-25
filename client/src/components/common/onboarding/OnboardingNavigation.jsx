import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

export const OnboardingNavigation = ({
  currentStep = 0,
  totalSteps = 3,
  isSubmitting = false,
  submitLabel = "Continue",
  onPrevious,
  onNext,
}) => {
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep >= totalSteps - 1;

  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      <button
        type="button"
        onClick={onPrevious}
        disabled={isFirstStep || isSubmitting}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back</span>
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={isSubmitting}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f0440a] px-7 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#f0440a]/25 transition-all hover:bg-[#cf3607] focus:outline-none focus:ring-4 focus:ring-[#f0440a]/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Saving...</span>
          </>
        ) : (
          <>
            <span>{isLastStep ? submitLabel : "Continue"}</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </div>
  );
};

export default OnboardingNavigation;
