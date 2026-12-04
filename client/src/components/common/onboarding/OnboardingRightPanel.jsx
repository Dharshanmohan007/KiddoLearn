export const OnboardingRightPanel = ({
  rightPanel = {},
  currentStep = 0,
  totalSteps = 3,
}) => {
  const { illustration, illustrationAlt, heading, description } = rightPanel;

  return (
    <aside className="flex h-full flex-col items-center justify-between rounded-[1.5rem] bg-[#FFE6DA] px-6 py-7 text-center sm:px-8 sm:py-9">
      {/* Copy */}
      <div className="space-y-2.5">
        <h2 className="headfont text-xl font-bold tracking-tight text-[#17191b] sm:text-2xl">
          {heading}
        </h2>
        <p className="mx-auto max-w-xs text-xs leading-relaxed text-[#55595d] sm:text-[13px]">
          {description}
        </p>
      </div>

      {/* Illustration */}
      <div className="my-5 flex w-full flex-1 items-center justify-center">
        {illustration && (
          <img
            src={illustration}
            alt={illustrationAlt || heading || "Onboarding illustration"}
            className="max-h-56 w-auto max-w-full rounded-2xl object-contain sm:max-h-72 lg:max-h-80"
            style={{
              maskImage:
                "radial-gradient(ellipse 75% 75% at 50% 50%, #000 68%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 75% at 50% 50%, #000 68%, transparent 100%)",
            }}
          />
        )}
      </div>

      {/* Slide dots */}
      <div
        className="flex items-center justify-center gap-1.5"
        aria-hidden="true"
      >
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isActive = index === currentStep;
          return (
            <span
              key={index}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                isActive ? "w-6 bg-[#f0440a]" : "w-1.5 bg-[#f0440a]/25"
              }`}
            />
          );
        })}
      </div>
    </aside>
  );
};

export default OnboardingRightPanel;
