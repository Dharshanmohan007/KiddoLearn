export const PortalLayout = ({
  sidebar,
  navbar,
  unboxedMain = false,
  children,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 p-3 pb-24 transition-colors sm:p-4 md:pb-4 lg:p-5">
      <div className="mx-auto flex w-full max-w-[1600px] items-start gap-3 sm:gap-4 lg:gap-3">
        {/* Left floating icon-only pill sidebar */}
        {sidebar}

        {/* Right main column: floating navbar + workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {navbar}
          <main
            className={
              unboxedMain
                ? "w-full lg:h-[calc(100vh-120px)]"
                : "h-[calc(100vh-160px)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors lg:h-[calc(100vh-120px)]"
            }
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default PortalLayout;
