import { Link } from "react-router-dom";
import GridMotion from "./GridMotion";

const ArrowUpRight = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const CUT_BTN =
  "[clip-path:polygon(10%_0,100%_0,100%_70%,90%_100%,0_100%,0_30%)]";

const GRID_ITEMS = [
  "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=640&q=75&auto=format&fit=crop",
  <div
    key="std15"
    className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1f120d] to-[#0a0605] p-3 text-left"
  >
    <span className="text-[10px] font-medium uppercase tracking-wider text-[#ff5a2a]">
      Primary
    </span>
    <span className="text-sm font-medium text-white">Std 1 to 5</span>
  </div>,
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&q=75&auto=format&fit=crop",
  <div
    key="live"
    className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#ff5a2a]/25 to-[#0a0605] p-3 text-left"
  >
    <span className="text-[10px] font-medium uppercase tracking-wider text-[#ff5a2a]">
      Interactive
    </span>
    <span className="text-sm font-medium text-white">Live Classes</span>
  </div>,
  "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=640&q=75&auto=format&fit=crop",
  <div
    key="std68"
    className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1f120d] to-[#0a0605] p-3 text-left"
  >
    <span className="text-[10px] font-medium uppercase tracking-wider text-[#ff5a2a]">
      Middle
    </span>
    <span className="text-sm font-medium text-white">Std 6 to 8</span>
  </div>,
  "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=640&q=75&auto=format&fit=crop",
  <div
    key="std912"
    className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#ff5a2a]/20 to-[#0a0605] p-3 text-left"
  >
    <span className="text-[10px] font-medium uppercase tracking-wider text-[#ff5a2a]">
      Board Prep
    </span>
    <span className="text-sm font-medium text-white">Std 9 to 12</span>
  </div>,
  "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=640&q=75&auto=format&fit=crop",
  <div
    key="tutors"
    className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1f120d] to-[#0a0605] p-3 text-left"
  >
    <span className="text-[10px] font-medium uppercase tracking-wider text-[#ff5a2a]">
      Mentors
    </span>
    <span className="text-sm font-medium text-white">Expert Tutors</span>
  </div>,
];

export default function Cta() {
  return (
    <section id="cta" className="w-full bg-[#f2f2f2]  py-0 ">
      <div className="relative isolate overflow-hidden bg-[#0a0605] px-6 pb-12 pt-20 font-sans text-white sm:px-10 sm:pb-16 sm:pt-24 lg:px-14 lg:pb-16 lg:pt-24">
        {/* Wide top-center S-curved cutout notch blending seamlessly into Courses white bg */}
        <div
          className="pointer-events-none absolute inset-x-0 -top-[2px] z-20 flex justify-center"
          aria-hidden="true"
        >
          <div className="h-[30px] w-[84%] max-w-[740px] sm:h-[42px] sm:w-[72%] lg:h-[3.5cqw]">
            <svg
              viewBox="0 -2 600 46"
              preserveAspectRatio="none"
              className="block h-full w-full"
            >
              <path
                d="M0,-2 C38,-2 44,44 82,44 L518,44 C556,44 562,-2 600,-2 Z"
                fill="#ffffff"
              />
            </svg>
          </div>
        </div>

        {/* Subtle warm orange ambient glows */}
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden="true"
        >
          <div className="absolute -left-[10%] bottom-[-20%] h-[20rem] w-[36rem] rounded-full bg-[#ff5a2a]/20 blur-3xl" />
          <div className="absolute -right-[10%] top-[10%] h-[22rem] w-[38rem] rounded-full bg-[#ff5a2a]/15 blur-3xl" />
        </div>

        {/* 2-column layout: Left CTA copy + Right GridMotion */}
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left column */}
          <div className="text-left lg:col-span-5">
            <p className="text-sm font-medium tracking-wide text-[#ff5a2a]">
              / Get started /
            </p>
            <h2 className="mt-4 text-3xl font-medium leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Solutions for all learning purposes
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
              Learnix has guided video lessons, practice tests, and expert
              tutors for every student from Std 1 to Std 12, whether building
              fundamentals or preparing for board exams.
            </p>

            <div className="mt-8">
              <Link
                to="/auth"
                className={`inline-flex items-center gap-2 bg-[#ff5a2a] px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#ff6e42] sm:text-base ${CUT_BTN}`}
              >
                Get Started
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right column: React Bits GridMotion */}
          <div className="relative h-[280px] w-full overflow-hidden rounded-2xl sm:h-[380px] lg:col-span-7 lg:h-[440px]">
            <GridMotion
              items={GRID_ITEMS}
              rows={4}
              aspectRatio={1.33}
              gap={16}
              radius={14}
              angle={-12}
              tilt={0}
              speed={24}
              direction="alternate"
              parallax={0.5}
              spotlight={0.6}
              dim={0.35}
              fade={0.5}
              grayscale={false}
              tileColor="#161210"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
