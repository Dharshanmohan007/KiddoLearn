import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccordionGallery from "./AccordionGallery";

const ArrowUpRight = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const CUT_BTN = "[clip-path:polygon(10%_0,100%_0,100%_70%,90%_100%,0_100%,0_30%)]";

const WHY_ITEMS = [
  {
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=80&auto=format&fit=crop",
    label: "Guided Syllabus • Std 1 to 12",
    link: "#courses",
  },
  {
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&q=80&auto=format&fit=crop",
    label: "Interactive Live Classes",
    link: "#courses",
  },
  {
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=80&auto=format&fit=crop",
    label: "Admin-Verified Expert Tutors",
    link: "#courses",
  },
  {
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900&q=80&auto=format&fit=crop",
    label: "Smart Quizzes & Board Prep",
    link: "#courses",
  },
  {
    image: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=900&q=80&auto=format&fit=crop",
    label: "Parent Progress Tracking",
    link: "#courses",
  },
];

export default function WhyChoose1() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <section id="why-us-gallery" className="w-full bg-[#f2f2f2] py-0  ">
      <div className="relative isolate overflow-hidden bg-[#0a0605] px-5 py-14 font-sans text-white sm:px-8 lg:px-14 lg:py-20">
        {/* Ambient orange glows matching Hero, WhyChooseUs, Cta & Footer */}
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute -left-[10%] top-[10%] h-[22rem] w-[40rem] rounded-full bg-[#ff5a2a]/15 blur-3xl" />
          <div className="absolute -right-[10%] bottom-[5%] h-[22rem] w-[38rem] rounded-full bg-[#ff5a2a]/15 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Content */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium tracking-wide text-[#ff5a2a]">/ Why choose us /</p>
            <h2 className="mt-4 text-3xl font-medium leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Built for Smarter Student Outcomes
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
              Every student from Std 1 to Std 12 gets structured video lessons, interactive chapter
              practice, and admin-verified tutors—all unified in one clear learning flow.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-white/75">
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a2a]" />
                <span>AI-assisted practice &amp; instant doubt hints</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a2a]" />
                <span>Verified educators across Maths, Science &amp; Coding</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a2a]" />
                <span>Real-time progress tracking for students &amp; parents</span>
              </li>
            </ul>

            <div className="mt-8">
              <Link
                to="/auth"
                className={`inline-flex items-center gap-2 bg-[#ff5a2a] px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#ff6e42] sm:text-base ${CUT_BTN}`}
              >
                Join Learnix
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right column: AccordionGallery */}
          <div className="lg:col-span-7">
            <AccordionGallery
              items={WHY_ITEMS}
              defaultIndex={2}
              expandRatio={0.52}
              trigger="hover"
              accentColor="#ff5a2a"
              overlayColor="#0a0605"
              textColor="#ffffff"
              grayscale
              showLabels
              duration={0.6}
              ease="power3.out"
              parallax={0.5}
              tilt={8}
              stagger={0.06}
              height={isMobile ? 280 : 460}
              gap={10}
              radius={16}
              orientation={isMobile ? "vertical" : "horizontal"}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
