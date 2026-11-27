import { useState } from "react";
import { Link } from "react-router-dom";

const ArrowUpRight = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const StarIcon = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 text-amber-400" aria-hidden="true">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.448a1 1 0 00-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.54 1.118l-3.367-2.448a1 1 0 00-1.175 0l-3.367 2.448c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
  </svg>
);

const CUTOUT_FILLET = {
  background: "radial-gradient(circle 18px at 0 0, transparent 17.5px, #ffffff 18px)",
};

function CircularClickBadge({ to, label }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="group/badge relative flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full"
    >
      {/* Subtle outer ring + spinning circular text */}
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full animate-[spin_14s_linear_infinite] text-[#0a0605]/70 transition-colors group-hover/badge:text-[#ff5a2a]"
        aria-hidden="true"
      >
        <defs>
          <path
            id="course-circle-path"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        <text className="fill-current text-[9.5px] font-semibold uppercase tracking-[0.21em]">
          <textPath href="#course-circle-path" startOffset="0%">
            • EXPLORE COURSE • JOIN NOW
          </textPath>
        </text>
      </svg>

      {/* Center #ff5a2a circle button */}
      <span className="absolute grid h-9 w-9 place-items-center rounded-full bg-[#ff5a2a] text-white shadow-[0_6px_16px_rgba(255,90,42,0.4)] transition-transform duration-300 group-hover/badge:scale-110 group-hover/badge:bg-[#0a0605]">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

const COURSES = [
  {
    id: 1,
    grade: "Std 1 – 5",
    rating: "4.8",
    reviews: "12,420",
    title: "Foundational Maths & Mental Arithmetic",
    description: "Build strong number sense, fractions, and geometry through interactive visual puzzles and guided practice.",
    price: "₹499",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: 2,
    grade: "Std 6 – 8",
    rating: "4.7",
    reviews: "8,910",
    title: "Science Explorers: Physics & Living World",
    description: "Clear concept breakdowns, animated experiments, and chapter-end quizzes aligned to school syllabi.",
    price: "₹699",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: 3,
    grade: "Std 9 – 10",
    rating: "4.9",
    reviews: "15,724",
    title: "Board Exam Mastery: Algebra & Trigonometry",
    description: "Step-by-step problem solving, timed mock tests, and live doubt sessions for high-scoring board prep.",
    price: "₹899",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: 4,
    grade: "Std 11 – 12",
    rating: "4.8",
    reviews: "6,340",
    title: "Senior Secondary Physics & Calculus",
    description: "Deep conceptual clarity with visual derivations, solved numericals, and mentor-guided weekly tests.",
    price: "₹1,199",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: 5,
    grade: "Std 4 – 10",
    rating: "4.9",
    reviews: "9,510",
    title: "English Grammar, Reading & Writing Studio",
    description: "Master comprehension, essay writing, and confident communication with structured weekly feedback.",
    price: "₹599",
    image: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: 6,
    grade: "Std 6 – 12",
    rating: "4.8",
    reviews: "7,180",
    title: "Young Coders: Logic, Web & Python",
    description: "Hands-on coding projects designed for school students to learn programming fundamentals from scratch.",
    price: "₹799",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=640&q=75&auto=format&fit=crop",
  },
];

function CourseCard({ course }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group relative flex w-[265px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl bg-[#f4f4f4] p-4 transition-transform duration-300 hover:-translate-y-1 sm:w-[320px]">
      <div>
        {/* Thumbnail */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
          {!imgError ? (
            <img
              src={course.image}
              alt={course.title}
              onError={() => setImgError(true)}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0a0605] to-[#ff5a2a]/60 text-xs font-medium text-white">
              {course.grade}
            </div>
          )}
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#0a0605] shadow-xs">
            {course.grade}
          </span>
        </div>

        {/* Rating row (like 2nd image) */}
        <div className="mt-3.5 flex items-center gap-1.5 text-xs">
          <span className="font-semibold text-[#0a0605]">{course.rating}</span>
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <StarIcon key={i} />
            ))}
          </div>
          <span className="text-black/45">({course.reviews})</span>
        </div>

        {/* Title & Description */}
        <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-[#0a0605] sm:text-lg">
          {course.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-black/60 sm:text-sm">
          {course.description}
        </p>
      </div>

      {/* Bottom row: Price on bottom-left (Join Now removed) */}
      <div className="mt-5 flex items-end justify-between pb-1 pr-20">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-black/45">Course Fee</p>
          <span className="text-xl font-bold text-[#0a0605]">{course.price}</span>
        </div>
      </div>

      {/* Outer card bottom-right concave curved cutout matching image 2 */}
      <div className="absolute bottom-0 right-0 z-10 flex h-[78px] w-[78px] items-center justify-center rounded-tl-[34px] bg-white pl-1.5 pt-1.5">
        <span aria-hidden="true" style={CUTOUT_FILLET} className="pointer-events-none absolute bottom-full right-0 h-[18px] w-[18px]" />
        <span aria-hidden="true" style={CUTOUT_FILLET} className="pointer-events-none absolute bottom-0 right-full h-[18px] w-[18px]" />
        <CircularClickBadge to="/auth" label={`Explore ${course.title}`} />
      </div>
    </article>
  );
}

export default function Courses() {
  return (
    <section id="courses" className="w-full bg-[#f2f2f2] py-0 ">
      <style>{`
        @keyframes courses-marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .courses-track {
          animation: courses-marquee 38s linear infinite;
        }
        .courses-viewport:hover .courses-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .courses-track {
            animation: none;
          }
        }
      `}</style>

      <div className="relative isolate overflow-hidden bg-white py-14 font-sans text-[#0a0605] lg:py-20">
        {/* Header */}
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium tracking-wide text-[#ff5a2a]">/ Courses /</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight text-[#0a0605] sm:text-4xl lg:text-5xl">
                Guided Courses for Every Standard
              </h2>
            </div>
            {/* <p className="max-w-md text-sm leading-relaxed text-black/60">
              Hover any card to pause. Explore structured lessons, practice tests, and live sessions from Std 1 to Std 12.
            </p> */}
          </div>
        </div>

        {/* Scrolling Carousel with subtle blurred & faded left/right edges (1st image style) */}
        <div className="courses-viewport relative mt-10 overflow-hidden py-4 lg:mt-12">
          {/* Left edge soft blur + fade */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-6 bg-gradient-to-r from-white via-white/80 to-transparent backdrop-blur-[2px] sm:w-20 lg:w-36"
            aria-hidden="true"
          />
          {/* Right edge soft blur + fade */}
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-6 bg-gradient-to-l from-white via-white/80 to-transparent backdrop-blur-[2px] sm:w-20 lg:w-36"
            aria-hidden="true"
          />

          {/* Continuous seamless track (duplicated list for infinite loop) */}
          <div className="courses-track flex w-max gap-5 px-2.5 sm:gap-6">
            {[...COURSES, ...COURSES].map((course, idx) => (
              <CourseCard key={`${course.id}-${idx}`} course={course} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
