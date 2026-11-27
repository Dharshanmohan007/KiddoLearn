const AVATARS = [
  "https://i.pravatar.cc/100?img=47",
  "https://i.pravatar.cc/100?img=12",
  "https://i.pravatar.cc/100?img=45",
  "https://i.pravatar.cc/100?img=32",
  "https://i.pravatar.cc/100?img=15",
];

const PIPELINE = [
  { label: "Join", icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" },
  { label: "Learn", icon: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" },
  { label: "Practice", icon: "M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" },
  { label: "Track", icon: "M3 3v18h18 M18 9l-5 5-4-4-3 3" },
  { label: "Excel", icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z", active: true },
];

const ISOMETRIC_TILES = [
  { label: "Std 1-5", x: "50%", y: "8%" },
  { label: "Maths", x: "32%", y: "26%" },
  { label: "Science", x: "68%", y: "26%" },
  { label: "English", x: "16%", y: "48%" },
  { label: "Live", x: "50%", y: "48%", accent: true },
  { label: "Coding", x: "84%", y: "48%" },
  { label: "Quizzes", x: "32%", y: "70%" },
  { label: "Boards", x: "68%", y: "70%" },
];

export default function WhyChooseUs() {
  return (
    <section id="why-us" className="w-full bg-[#f2f2f2] px-2 py-0 lg:px-[0.7cqw]">
      <div className="relative isolate overflow-hidden bg-[#0a0605] px-5 py-14 font-sans text-white sm:px-8 lg:px-14 lg:py-20">
        {/* Ambient orange glows matching Hero, Cta & Footer */}
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute -left-[10%] top-[10%] h-[22rem] w-[40rem] rounded-full bg-[#ff5a2a]/15 blur-3xl" />
          <div className="absolute -right-[10%] bottom-[5%] h-[22rem] w-[38rem] rounded-full bg-[#ff5a2a]/15 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium tracking-wide text-[#ff5a2a]">/ Why choose us /</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl lg:text-5xl">
                Built for Smarter Student Outcomes
              </h2>
            </div>
            {/* <p className="max-w-md text-sm leading-relaxed text-white/60">
              Everything students and parents need—from interactive lessons to verified tutors—in one structured platform.
            </p> */}
          </div>

          {/* 5-Card Bento Grid matching VengeanceUI why-us-bento */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Card 1: Top Left (col-span-8) */}
            <div className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#130f0d] p-6 transition-colors hover:border-[#ff5a2a]/50 sm:flex-row sm:items-center sm:p-8 lg:col-span-8">
              <span className="pointer-events-none absolute bottom-2 right-5 select-none text-7xl font-bold text-white/[0.03]">
                01
              </span>
              <div className="relative z-10 max-w-md">
                <h3 className="text-xl font-semibold text-white sm:text-2xl">
                  AI &amp; Smart Practice
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/65">
                  Adaptive quizzes, instant concept hints, and automated revision plans help students
                  tackle weak chapters without feeling overwhelmed.
                </p>
              </div>

              {/* Isometric AI tile graphic */}
              <div className="relative mt-6 flex h-32 w-36 shrink-0 items-center justify-center self-center sm:mt-0 sm:self-auto">
                <div className="grid h-24 w-24 rotate-45 skew-x-12 place-items-center rounded-2xl border border-white/20 bg-white shadow-[0_20px_40px_rgba(255,90,42,0.28)] transition-transform duration-500 group-hover:scale-105">
                  <span className="-rotate-45 text-2xl font-black tracking-tight text-[#ff5a2a]">
                    AI
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Right Tall Card (col-span-4, row-span-2) */}
            <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#130f0d] p-6 transition-colors hover:border-[#ff5a2a]/50 sm:p-8 lg:col-span-4 lg:row-span-2">
              <span className="pointer-events-none absolute bottom-2 right-5 select-none text-7xl font-bold text-white/[0.03]">
                02
              </span>

              {/* Stacked fanned cards visual */}
              <div className="relative mx-auto my-4 flex h-44 w-full max-w-[260px] items-center justify-center">
                <div className="absolute h-36 w-52 -rotate-6 rounded-xl border border-white/10 bg-white/10 transition-transform duration-500 group-hover:-rotate-12" />
                <div className="absolute h-36 w-52 -rotate-3 rounded-xl border border-white/15 bg-white/20 transition-transform duration-500 group-hover:-rotate-6" />
                <div className="relative z-10 flex h-36 w-52 flex-col justify-between rounded-xl bg-white p-4 text-[#0a0605] shadow-[0_20px_50px_rgba(0,0,0,0.65)] transition-transform duration-500 group-hover:translate-y-[-4px]">
                  <div className="flex items-center gap-1">
                    <span className="h-2.5 w-1.5 rounded-full bg-[#0a0605]" />
                    <span className="h-2.5 w-1 rounded-full bg-[#ff5a2a]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-[#0a0605]" />
                  </div>
                  <div className="font-mono text-sm font-bold leading-snug text-[#0a0605]">
                    Learn.
                    <br />
                    Practice.
                    <br />
                    Excel.
                  </div>
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#ff5a2a]">
                    &gt; READY TO GROW _
                  </p>
                </div>
              </div>

              <div className="relative z-10 mt-6">
                <h3 className="text-xl font-semibold text-white sm:text-2xl">
                  From Foundation to Mastery
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/65">
                  Start with basics in Std 1 and progress smoothly through Class 12 board prep—with
                  guided support at every milestone.
                </p>
              </div>
            </div>

            {/* Card 3: Middle Left (col-span-4) */}
            <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#130f0d] p-6 transition-colors hover:border-[#ff5a2a]/50 sm:p-7 lg:col-span-4">
              <span className="pointer-events-none absolute bottom-1 right-4 select-none text-7xl font-bold text-white/[0.03]">
                03
              </span>

              {/* Overlapping avatars */}
              <div className="mb-6 flex -space-x-2.5">
                {AVATARS.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt=""
                    loading="lazy"
                    className="h-10 w-10 rounded-full border-2 border-[#130f0d] object-cover transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                ))}
              </div>

              <div className="relative z-10">
                <h3 className="text-lg font-semibold text-white sm:text-xl">
                  Verified Expert Tutors
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  Learn directly from admin-approved educators across Maths, Science, English, and
                  Coding—no unverified instructors.
                </p>
              </div>
            </div>

            {/* Card 4: Middle Center (col-span-4) */}
            <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#130f0d] p-6 transition-colors hover:border-[#ff5a2a]/50 sm:p-7 lg:col-span-4">
              <span className="pointer-events-none absolute bottom-1 right-4 select-none text-7xl font-bold text-white/[0.03]">
                04
              </span>

              {/* 5-step pipeline */}
              <div className="mb-6 flex items-center justify-between gap-1">
                {PIPELINE.map((step) => (
                  <div key={step.label} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-full border ${
                        step.active
                          ? "border-[#ff5a2a] bg-[#ff5a2a] text-white shadow-[0_0_18px_rgba(255,90,42,0.5)]"
                          : "border-white/15 bg-white/[0.04] text-white/75"
                      }`}
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={step.icon} />
                      </svg>
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-wider text-white/55">
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="relative z-10">
                <h3 className="text-lg font-semibold text-white sm:text-xl">
                  Structured Flow
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  One clear learning path from start to finish—video lessons, chapter quizzes, and
                  parent-visible progress reports.
                </p>
              </div>
            </div>

            {/* Card 5: Bottom Full Width (col-span-12) */}
            <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#130f0d] p-6 transition-colors hover:border-[#ff5a2a]/50 sm:p-8 lg:col-span-12 lg:flex-row lg:items-center">
              <span className="pointer-events-none absolute bottom-1 right-6 select-none text-8xl font-bold text-white/[0.03]">
                05
              </span>

              <div className="relative z-10 max-w-lg">
                <h3 className="text-xl font-semibold text-white sm:text-2xl">
                  Complete Std 1 to 12 Coverage
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/65">
                  Primary, middle school, high school, and higher secondary—every grade, subject, and
                  interactive session unified under one cohesive platform.
                </p>
              </div>

              {/* Isometric subject pyramid graphic */}
              <div className="relative mt-8 h-40 w-full max-w-[340px] shrink-0 scale-90 self-center sm:scale-100 lg:mt-0">
                {ISOMETRIC_TILES.map((tile) => (
                  <div
                    key={tile.label}
                    style={{ left: tile.x, top: tile.y }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rotate-45 skew-x-12 rounded-lg border px-3 py-2 shadow-lg transition-transform duration-300 group-hover:-translate-y-[55%] ${
                      tile.accent
                        ? "z-20 border-[#ff5a2a] bg-[#ff5a2a] text-white shadow-[0_0_24px_rgba(255,90,42,0.5)]"
                        : "z-10 border-white/15 bg-white text-[#0a0605]"
                    }`}
                  >
                    <span className="block -rotate-45 text-[9px] font-bold uppercase tracking-wider">
                      {tile.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
