export const OnboardingProgress = ({ currentStep = 0, totalSteps = 3 }) => {
  const safeTotal = Math.max(1, totalSteps);
  const displayStep = Math.min(currentStep + 1, safeTotal);

  return (
    <div className="space-y-2" aria-label={`Step ${displayStep} of ${safeTotal}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {displayStep} OF {safeTotal}
      </p>
      <div className="flex items-center gap-2">
        {Array.from({ length: safeTotal }).map((_, index) => {
          const isReached = index <= currentStep;
          return (
            <span
              key={index}
              className={`h-1 w-9 rounded-full transition-colors duration-200 ${
                isReached ? "bg-[#f0440a]" : "bg-slate-200"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

export default OnboardingProgress;
