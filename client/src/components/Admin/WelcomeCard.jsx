import { useAuth } from "../../context/AuthContext";
import userHiImg from "../../assets/User_HI.svg";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function WelcomeCard({ fallbackName = "Admin" }) {
  const { user } = useAuth();
  const firstName =
    user?.profile?.firstName?.trim() ||
    user?.name?.split(" ")[0] ||
    fallbackName;

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="relative isolate flex h-full min-h-[200px] w-full flex-col justify-between overflow-hidden bg-[#0a0605] p-3 text-white sm:p-6">
      {/* Warm Learnix orange ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -left-10 -top-10 h-36 w-48 rounded-full bg-[#ff5a2a]/25 blur-3xl" />
        <div className="absolute -bottom-8 right-2 h-40 w-40 rounded-full bg-[#ff5a2a]/30 blur-3xl" />
      </div>

      {/* Top eyebrow + Greeting */}
      <div className="relative z-10 max-w-[68%]">
        {/* <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#ff5a2a]">
          / Welcome /
        </p> */}
        <h2 className="mt-2 headfont text-xl font-bold leading-snug tracking-tight text-white sm:text-xl">
          <span className="">{getGreeting()},</span>
          <br />
          <span className="text-[#ff5a2a]">{firstName}!</span>
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-[13px]">
          Here&apos;s what&apos;s happening today.
        </p>
      </div>

      {/* Bottom date chip */}
      <div className="relative z-10 mt-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a2a]" />
          {today}
        </span>
      </div>

      {/* Waving illustration anchored bottom-right */}
      <img
        src={userHiImg}
        alt="Welcome illustration"
        draggable="false"
        className="pointer-events-none absolute -bottom-1 right-1 h-[100%] max-h-[220px] w-auto select-none object-contain object-bottom drop-shadow-[0_12px_24px_rgba(255,90,42,0.22)]"
      />
    </div>
  );
}
