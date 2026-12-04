export const OnboardingLayout = ({ left, right }) => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[var(--app-bg)] flex items-center justify-center p-3 sm:p-6 lg:p-8">
      <main className="w-full max-w-6xl rounded-[1.75rem] border border-slate-100 bg-white p-5 shadow-xl shadow-slate-900/5 sm:rounded-[2rem] sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch lg:gap-9">
          {/* Form side (~65%) */}
          <div className="lg:col-span-8">{left}</div>

          {/* Illustration side (~35%) */}
          <div className="lg:col-span-4">{right}</div>
        </div>
      </main>
    </div>
  );
};

export default OnboardingLayout;
