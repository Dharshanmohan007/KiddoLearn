import { Link } from "react-router-dom";

const ArrowUpRight = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const CUT_BTN = "[clip-path:polygon(10%_0,100%_0,100%_70%,90%_100%,0_100%,0_30%)]";

const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "About Us", href: "#about" },
      { label: "Solutions", href: "#cta" },
      { label: "FAQ", href: "#faq" },
      { label: "Get Started", to: "/auth" },
    ],
  },
  {
    title: "Programs",
    links: [
      { label: "Std 1 to 5 • Primary", to: "/auth" },
      { label: "Std 6 to 8 • Middle", to: "/auth" },
      { label: "Std 9 to 10 • High School", to: "/auth" },
      { label: "Std 11 to 12 • Board Prep", to: "/auth" },
    ],
  },
  {
    title: "Portals",
    links: [
      { label: "Student Portal", to: "/auth" },
      { label: "Instructor Studio", to: "/auth" },
      { label: "Admin Console", to: "/auth" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="w-full bg-[#f2f2f2] px-2 pb-2 pt-0 lg:px-[0.7cqw] lg:pb-[0.7cqw]">
      <div className="relative isolate overflow-hidden rounded-2xl bg-[#0a0605] px-6 pb-8 pt-14 font-sans text-white sm:px-10 lg:rounded-[2cqw] lg:px-14 lg:pb-10 lg:pt-20">
        {/* Warm orange ambient glows matching Hero, LearnersShowcase & Cta */}
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute -left-[12%] top-[-15%] h-[22rem] w-[40rem] rounded-full bg-[#ff5a2a]/20 blur-3xl" />
          <div className="absolute -right-[10%] bottom-[-20%] h-[20rem] w-[36rem] rounded-full bg-[#ff5a2a]/15 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl">
          {/* Top brand + links grid */}
          <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-12 lg:gap-8 lg:pb-16">
            {/* Brand column */}
            <div className="lg:col-span-5">
              <Link to="/" className="inline-flex items-center gap-2.5 text-xl font-semibold uppercase tracking-[0.22em] text-white">
                <svg viewBox="0 0 32 20" className="h-5 w-7 text-[#ff5a2a]" fill="currentColor" aria-hidden="true">
                  <path d="M0 20V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11H0Zm18 0V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11h-5Z" />
                </svg>
                <span>Learnix</span>
              </Link>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
                A smarter digital learning platform for students from Std 1 to Std 12—combining
                live classes, guided lessons, and verified tutors.
              </p>

              <div className="mt-7">
                <Link
                  to="/auth"
                  className={`inline-flex items-center gap-2 bg-[#ff5a2a] px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-[#ff6e42] ${CUT_BTN}`}
                >
                  Join Learnix
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Navigation columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              {FOOTER_COLUMNS.map((col) => (
                <div key={col.title}>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#ff5a2a]">
                    / {col.title} /
                  </p>
                  <ul className="mt-4 space-y-3">
                    {col.links.map((item) => (
                      <li key={item.label}>
                        {item.to ? (
                          <Link
                            to={item.to}
                            className="inline-flex items-center gap-1 text-sm text-white/70 transition-colors hover:text-white"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            className="inline-flex items-center gap-1 text-sm text-white/70 transition-colors hover:text-white"
                          >
                            {item.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Oversized subtle brand display */}
          <div className="select-none overflow-hidden py-6 text-center lg:py-8" aria-hidden="true">
            <p className="bg-gradient-to-b from-white/20 via-white/10 to-transparent bg-clip-text text-5xl font-semibold uppercase tracking-[0.14em] text-transparent sm:text-8xl sm:tracking-[0.18em] lg:text-[9.5rem] lg:leading-none">
              LEARNIX
            </p>
          </div>

          {/* Bottom copyright row */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
            <p>© {new Date().getFullYear()} Learnix • KiddoLearn Platform. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <a href="#about" className="transition-colors hover:text-white">
                Privacy Policy
              </a>
              <a href="#faq" className="transition-colors hover:text-white">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
