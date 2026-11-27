import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LearnersShowcase from "../LearnersShowcase";
import DomeGallery from "./DomeGallery";

const ArrowUpRight = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const CUT_BTN = "[clip-path:polygon(10%_0,100%_0,100%_70%,90%_100%,0_100%,0_30%)]";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function Reveal({ children, className = "", delay = 0 }) {
  const [ref, inView] = useInView(0.15);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
        inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function AboutUs() {
  return (
    <>
      <section id="about" className="w-full bg-[#f2f2f2] py-0 ">
        <div className="relative isolate overflow-hidden bg-white px-5 py-12 font-sans text-[#0a0605] lg:px-14 lg:py-16">
          {/* subtle background accent */}
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="absolute -right-[10%] top-[10%] h-[18rem] w-[36rem] rounded-full bg-orange-500/[0.06] blur-3xl" />
          </div>

          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left column: About us text & CTA */}
              <div className="lg:col-span-5">
                <Reveal>
                  <p className="text-sm font-medium tracking-wide text-[#ff5a2a]">/ About us /</p>
                  <h2 className="mt-4 text-4xl font-light uppercase leading-[1.05] tracking-wide text-[#0a0605] sm:text-5xl lg:text-6xl">
                    We make
                    <br />
                    learning
                    <br />
                    <span className="font-normal text-[#ff5a2a]">smarter</span>
                  </h2>
                </Reveal>

                <Reveal delay={150}>
                  <p className="mt-6 max-w-xl text-base leading-relaxed text-black/65 lg:text-lg">
                    Learnix is a digital learning platform for students from Std 1 to Std 12. We combine
                    guided video lessons, practice tests, and expert tutors so every child can learn with
                    confidence and parents can see real progress.
                  </p>
                  <Link
                    to="/auth"
                    className={`mt-7 inline-flex items-center gap-2 bg-[#ff5a2a] px-8 py-3.5 text-base font-medium text-white transition-colors hover:bg-[#ff6e42] ${CUT_BTN}`}
                  >
                    Join Learnix
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Reveal>
              </div>

              {/* Right column: Interactive 3D DomeGallery (transparent fade, slow auto-rotate, drag enabled, click disabled) */}
              <div className="relative h-[340px] w-full overflow-hidden sm:h-[400px] lg:col-span-7 lg:h-[460px]">
                <DomeGallery
                  fit={0.8}
                  minRadius={600}
                  maxVerticalRotationDeg={0}
                  segments={34}
                  dragDampening={2}
                  autoRotateSpeed={3.5}
                  grayscale={false}
                  overlayBlurColor="#ffffff"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* <LearnersShowcase
        images={[
          "/images/showcase/live.jpg",
          "/images/showcase/std1-5.jpg",
          "/images/showcase/std6-8.jpg",
          "/images/showcase/std9-10.jpg",
          "/images/showcase/std11-12.jpg",
        ]}
      /> */}
    </>
  );
}
