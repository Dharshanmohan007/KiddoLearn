import { useState } from "react";
import { Link } from "react-router-dom";

const ArrowUpRight = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const PlusMinusIcon = ({ open }) => (
  <span
    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-colors ${
      open
        ? "border-[#ff5a2a] text-[#ff5a2a]"
        : "border-black/25 text-[#0a0605]"
    }`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M5 12h14" />
      {!open && <path d="M12 5v14" />}
    </svg>
  </span>
);

const CUT_BTN = "[clip-path:polygon(10%_0,100%_0,100%_70%,90%_100%,0_100%,0_30%)]";

const FAQS = [
  {
    q: "How does Learnix help students from Std 1 to Std 12?",
    a: "Learnix combines structured, syllabus-aligned video lessons, chapter-wise practice tests, and guided doubt-clearing sessions tailored to every grade from primary school through Class 12 board preparation.",
  },
  {
    q: "Are live classes and recorded lessons both included?",
    a: "Yes. Students can attend interactive live classes with expert tutors and revisit recorded video lessons anytime at their own pace for revision.",
  },
  {
    q: "How are tutors verified before teaching on the platform?",
    a: "Every instructor application goes through an admin verification and approval workflow before they gain access to classroom and teaching tools, ensuring safe, high-quality instruction.",
  },
  {
    q: "Can parents track their child's progress and scores?",
    a: "Yes. Weekly progress reports, chapter quiz scores, and learning streaks make it easy for both students and parents to see strengths and focus areas.",
  },
  {
    q: "How do I get started as a student or instructor?",
    a: "Click Get Started to create an account using your email or Google Sign-In. Students get instant access to their dashboard, while instructors are activated once approved by an admin.",
  },
];

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <section id="faq" className="w-full bg-[#f2f2f2] py-0 ">
      <div className="relative isolate overflow-hidden bg-[#f8f8f8] px-5 py-14 font-sans text-[#0a0605] sm:px-8 lg:px-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Heading top + Helper & CTA bottom */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div>
              <p className="text-sm font-medium tracking-wide text-[#ff5a2a]">/ FAQ /</p>
              <h2 className="mt-4 text-3xl font-medium leading-[1.1] tracking-tight text-[#0a0605] sm:text-4xl lg:text-5xl">
                General Questions
                <br />
                asked by learners.
              </h2>
            </div>

            <div>
              <p className="max-w-xs text-sm leading-relaxed text-black/60">
                Our friendly team is always here to help you with quick, clear, and reliable answers
                whenever needed.
              </p>
              <Link
                to="/auth"
                className={`mt-5 inline-flex items-center gap-2 bg-[#0a0605] px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-[#ff5a2a] ${CUT_BTN}`}
              >
                Get Started
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right column: Accordion cards */}
          <div className="flex flex-col gap-3.5 lg:col-span-7">
            {FAQS.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border bg-white transition-all duration-200 ${
                    isOpen
                      ? "border-black/15 shadow-[0_8px_24px_rgba(10,6,5,0.05)]"
                      : "border-black/10 hover:border-black/20"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left sm:p-6"
                  >
                    <span className="text-base font-medium leading-snug text-[#0a0605] sm:text-lg">
                      {item.q}
                    </span>
                    <PlusMinusIcon open={isOpen} />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-0 text-sm leading-relaxed text-black/60 sm:px-6 sm:pb-6">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
