import { Link } from "react-router-dom";
import heroimg from "../../assets/login/login.svg";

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

const Dot = ({ className = "" }) => (
  <span
    className={`absolute hidden h-[2.2cqw] w-[2.2cqw] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-orange-500/60 lg:grid ${className}`}
  >
    <span className="h-[0.8cqw] w-[0.8cqw] rounded-full bg-orange-500 shadow-[0_0_12px_#ff5a2a]" />
  </span>
);

const CUT_BTN_DARK =
  "[clip-path:polygon(10%_0,100%_0,100%_70%,90%_100%,0_100%,0_30%)]";

export default function Test({
  heroImage = { heroimg },
  tutorImage = "/images/tutor.png",
  avatars = [
    "https://i.pravatar.cc/120?img=47",
    "https://i.pravatar.cc/120?img=12",
    "https://i.pravatar.cc/120?img=45",
  ],
}) {
  return (
    <div className="w-full bg-[#f2f2f2] p-2 pb-0 [container-type:inline-size] lg:p-[0.7cqw] lg:pb-0">
      <section className="relative isolate flex w-full flex-col gap-6 overflow-hidden rounded-2xl bg-[#0a0605] px-5 pt-0 font-sans text-white sm:gap-8 lg:block lg:aspect-[800/400] lg:gap-0 lg:rounded-[2cqw] lg:p-0 lg:[font-size:1cqw]">
        {/* glowing background swooshes */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-[15%] top-[8%] h-[34%] w-[75%] -rotate-[14deg] rounded-[100%] bg-gradient-to-r from-transparent via-orange-600/40 to-transparent blur-3xl" />
          <div className="absolute -right-[10%] top-[18%] h-[30%] w-[70%] rotate-[10deg] rounded-[100%] bg-gradient-to-r from-transparent via-orange-500/35 to-transparent blur-3xl" />
          <div className="absolute left-[10%] top-[62%] h-[22%] w-[90%] rotate-[-6deg] rounded-[100%] bg-gradient-to-r from-orange-700/30 via-red-600/30 to-transparent blur-3xl" />
          <div className="absolute left-1/2 top-[20%] h-[60%] w-[40%] -translate-x-1/2 rounded-full bg-orange-900/30 blur-3xl" />
          <svg
            className="absolute inset-0 hidden h-full w-full lg:block"
            viewBox="0 0 800 567"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <polyline
              points="498,205 545,162 752,162 752,300"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        {/* notched navbar: logo sits in a smooth S-curved cut-out tab, box-style Log In button on the right */}
        <div className="pointer-events-none absolute inset-x-0 -top-[2px] z-30 flex justify-center">
          <Link
            to="/"
            className="pointer-events-auto relative flex h-11 w-[176px] items-center justify-center gap-1.5 text-[#111] sm:h-12 sm:w-[270px] sm:gap-2 lg:h-[4.6cqw] lg:w-[30cqw] lg:gap-[0.7cqw]"
          >
            <svg
              viewBox="0 -2 360 58"
              preserveAspectRatio="none"
              className="absolute inset-0 block h-full w-full"
              aria-hidden="true"
            >
              <path
                d="M0,-2 C30,-2 38,56 72,56 L288,56 C322,56 330,-2 360,-2 Z"
                fill="#f2f2f2"
              />
            </svg>
            <svg
              viewBox="0 0 32 20"
              className="relative z-10 h-3.5 w-5 text-orange-500 sm:h-4 sm:w-6 lg:h-[1.6cqw] lg:w-[2.4cqw]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M0 20V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11H0Zm18 0V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11h-5Z" />
            </svg>
            <span className="relative z-10 text-xs font-semibold uppercase tracking-[0.2em] sm:text-sm sm:tracking-[0.25em] lg:text-[1.6em]">
              Learnix
            </span>
          </Link>
        </div>

        <header className="relative z-20 flex h-12 items-center justify-end pt-1.5 sm:h-14 sm:pt-2 lg:absolute lg:inset-x-0 lg:top-0 lg:h-auto lg:px-[2.4cqw] lg:pt-[1.6cqw]">
          <Link
            to="/auth"
            className={`flex items-center gap-1 bg-[#ff5a2a] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#ff6e42] sm:gap-1.5 sm:px-5 sm:py-2.5 sm:text-sm lg:gap-[0.5cqw] lg:px-[2.6cqw] lg:py-[1cqw] lg:text-[1.25em] ${CUT_BTN_DARK}`}
          >
            Log In
            <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-[1.2cqw] lg:w-[1.2cqw]" />
          </Link>
        </header>

        {/* orange corner mark */}
        <div
          className="absolute left-[14.6cqw] top-[7.6cqw] hidden h-[5cqw] w-[5cqw] lg:block"
          aria-hidden="true"
        >
          <span className="absolute right-0 top-0 h-[55%] w-[55%] rounded-tr-full bg-[#ff5a2a]" />
          <span className="absolute bottom-0 left-0 h-[45%] w-[45%] rounded-bl-full bg-[#ff5a2a]" />
        </div>

        {/* tagline */}
        <div className="flex items-center gap-3 lg:absolute lg:left-[4.6cqw] lg:top-[20cqw] lg:w-[17cqw] lg:flex-col lg:gap-[1cqw] lg:text-center">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-[#ff5a2a] lg:h-[2.2cqw] lg:w-[2.2cqw] lg:rounded-[0.4cqw]">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 lg:h-[1.2cqw] lg:w-[1.2cqw]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m3 9 9-5 9 5-9 5-9-5Z M7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5" />
            </svg>
          </span>
          <p className="text-sm leading-snug lg:text-[1.35em]">
            A Smarter Way <br className="hidden lg:block" /> To Learn Grow And{" "}
            <br className="hidden lg:block" /> Advance
          </p>
        </div>

        {/* headline */}
        <h1 className="bg-gradient-to-b from-white via-white/85 to-white/35 bg-clip-text text-4xl font-light uppercase leading-[1.05] tracking-wide text-transparent sm:text-5xl md:text-6xl lg:absolute lg:left-[71.2cqw] lg:top-[22.2cqw] lg:z-10 lg:text-[4.9em]">
          Smart
          <br />
          Learning
          <br />
          Digital
          <br />
          Future
        </h1>

        {/* hero photo (swap the src for your own image) */}
        <div className="relative z-0 mx-auto flex h-[17rem] w-4/5 max-w-sm items-end justify-center sm:h-[22rem] lg:absolute lg:bottom-1 lg:left-[30cqw] lg:mx-0 lg:h-[88%] lg:w-[41cqw] lg:max-w-none">
          <img
            src={heroimg}
            alt="Smiling student holding books"
            className="h-full w-full object-contain object-bottom"
          />
        </div>

        {/* students stat */}
        <div className="flex items-center gap-4 lg:absolute lg:left-[22cqw] lg:top-[19.5cqw] lg:z-10 lg:block">
          <div className="flex items-end gap-1 lg:gap-[0.5cqw]">
            <img
              src={avatars[0]}
              alt=""
              className="h-9 w-9 rounded-sm object-cover lg:h-[3.4cqw] lg:w-[3.4cqw]"
            />
            <img
              src={avatars[1]}
              alt=""
              className="h-12 w-12 rounded-sm object-cover lg:h-[5.6cqw] lg:w-[5.6cqw]"
            />
            <img
              src={avatars[2]}
              alt=""
              className="h-9 w-9 rounded-sm object-cover lg:h-[3.4cqw] lg:w-[3.4cqw]"
            />
          </div>
          <div className="lg:mt-[2.6cqw] lg:ml-[0.4cqw]">
            <p className="text-3xl font-light lg:text-[3.7em] lg:leading-none">
              120K+
            </p>
            <p className="mt-1 text-sm text-white/70 lg:mt-[1.2cqw] lg:text-[1.3em] lg:leading-snug">
              Students' Skills <br className="hidden lg:block" /> Improved
            </p>
          </div>
        </div>

        <Dot className="left-[71.2cqw] top-[18.8cqw]" />
        <Dot className="left-[17cqw] top-[37.5cqw]" />

        {/* orange result card */}
        {/* <div className="relative -mx-5 h-[19rem] overflow-hidden bg-[#ff5a2a] p-5 sm:mx-0 sm:h-[21rem] sm:rounded-xl lg:absolute lg:bottom-0 lg:left-0 lg:z-10 lg:mx-0 lg:h-[45%] lg:w-[23.4cqw] lg:rounded-none lg:p-[1.6cqw]">
          <p className="text-5xl font-light lg:text-[4.6em] lg:leading-none">
            87%
          </p>
          <p className="mt-2 max-w-[11rem] text-sm leading-snug text-white/90 lg:mt-[0.8cqw] lg:max-w-[16cqw] lg:text-[1.15em]">
            Of students achieved better results through guided learning
          </p>
          <a
            href="#"
            aria-label="See results"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center bg-white text-[#ff5a2a] [clip-path:polygon(0_0,78%_0,100%_22%,100%_100%,0_100%)] lg:right-[0.9cqw] lg:top-[0.9cqw] lg:h-[3.8cqw] lg:w-[3.8cqw]"
          >
            <ArrowUpRight className="h-5 w-5 lg:h-[1.8cqw] lg:w-[1.8cqw]" />
          </a>
          <img
            src={tutorImage}
            alt="Tutor Floyd Miles"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute bottom-0 left-1/2 h-[68%] -translate-x-1/2 object-contain object-bottom lg:left-[10.5cqw]"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#ff5a2a] to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-center gap-3 lg:bottom-[1.2cqw] lg:left-[1.6cqw] lg:gap-[1.2cqw]">
            <span className="text-base font-medium lg:text-[1.5em]">
              Floyd Miles
            </span>
            <span className="h-6 w-px bg-white/50 lg:h-[2.4cqw]" />
            <span className="text-xs leading-tight lg:text-[1.05em]">
              12 Years of <br /> Experience
            </span>
          </div>
        </div> */}

        {/* white CTA card */}
        {/* <div className="relative z-10 -mx-5 flex flex-col gap-6 bg-white p-6 text-[#111] sm:mx-0 sm:flex-row sm:rounded-xl lg:absolute lg:bottom-0 lg:left-[23.4cqw] lg:mx-0 lg:h-[25%] lg:w-[53.6cqw] lg:gap-0 lg:rounded-none lg:p-0">
          <div className="sm:w-1/2 lg:flex lg:w-[50%] lg:flex-col lg:justify-center lg:pl-[2.4cqw] lg:pr-[1cqw]">
            <h2 className="text-2xl font-medium leading-tight lg:text-[2.35em]">
              Ready To Develop <br className="hidden lg:block" /> Your Next
              Skill?
            </h2>
            <a
              href="#"
              className={`mt-5 inline-block bg-black px-8 py-3 text-sm font-medium text-white hover:bg-[#222] lg:mt-[1.6cqw] lg:px-[3cqw] lg:py-[1.1cqw] lg:text-[1.2em] ${CUT_BTN_DARK}`}
            >
              Start now
            </a>
          </div>
          <div className="hidden w-px bg-black/15 lg:my-[2.6cqw] lg:block" />
          <div className="sm:w-1/2 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:pl-[2.4cqw] lg:pr-[2cqw]">
            <p className="text-sm font-medium lg:text-[1.2em]">/ Step 1 /</p>
            <p className="mt-2 text-sm leading-snug text-black/70 lg:mt-[1.8cqw] lg:text-[1.2em]">
              Follow our guided lessons and start your journey toward real-world
              success today.
            </p>
          </div>
        </div> */}

        {/* demo block */}
        <div className="flex flex-col items-center gap-3 pb-8 text-center lg:absolute lg:left-[78.4cqw] lg:top-[75.2cqw] lg:z-10 lg:w-[19.6cqw] lg:gap-[1cqw] lg:pb-0">
          <div className="flex items-center">
            <a
              href="#"
              aria-label="Play demo"
              className="grid h-12 w-12 place-items-center rounded-full bg-[#ff5a2a] lg:h-[3.6cqw] lg:w-[3.6cqw]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 lg:h-[1.4cqw] lg:w-[1.4cqw]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </a>
            <img
              src={avatars[2]}
              alt=""
              className="-ml-2 h-12 w-12 rounded-full border-2 border-[#0a0605] object-cover lg:-ml-[0.6cqw] lg:h-[3.6cqw] lg:w-[3.6cqw]"
            />
          </div>
          <p className="max-w-xs text-sm leading-snug text-white/80 lg:max-w-none lg:text-[1.15em]">
            Improve Real-World <br className="hidden lg:block" /> Skills Through
            Professional <br className="hidden lg:block" /> Video Analysis And
            Guided <br className="hidden lg:block" /> Instruction
          </p>
          <a
            href="#"
            className="text-xs font-medium uppercase tracking-wide underline underline-offset-4 lg:text-[1.1em]"
          >
            View Demo
          </a>
        </div>
      </section>
    </div>
  );
}
