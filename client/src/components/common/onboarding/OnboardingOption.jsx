import {
  Atom,
  Award,
  BookmarkCheck,
  BookOpen,
  BookOpenText,
  BookText,
  Calculator,
  Check,
  Clock,
  Clock3,
  Code2,
  FlaskConical,
  Gamepad2,
  Globe,
  Globe2,
  GraduationCap,
  Headphones,
  Hourglass,
  Landmark,
  LayoutGrid,
  Lightbulb,
  Monitor,
  Pencil,
  Play,
  Rocket,
  Sparkles,
  Star,
  Sun,
  Target,
  Triangle,
  Trophy,
  Zap,
} from "lucide-react";

const ICON_MAP = {
  Atom,
  Award,
  BookmarkCheck,
  BookOpen,
  BookOpenText,
  BookText,
  Calculator,
  Clock,
  Clock3,
  Code2,
  FlaskConical,
  Gamepad2,
  Globe,
  Globe2,
  GraduationCap,
  Headphones,
  Hourglass,
  Landmark,
  LayoutGrid,
  Lightbulb,
  Monitor,
  Pencil,
  Play,
  Rocket,
  Sparkles,
  Star,
  Sun,
  Target,
  Triangle,
  Trophy,
  Zap,
};

export const OnboardingOption = ({
  label,
  icon,
  selected = false,
  onClick,
  compact = false,
}) => {
  const IconComponent = ICON_MAP[icon] || Sparkles;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl border text-left transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#f0440a]/25 ${
        compact ? "px-3 py-2" : "px-3.5 py-2.5 sm:py-3"
      } ${
        selected
          ? "border-[#f0440a] bg-white text-[#f0440a] shadow-xs ring-1 ring-[#f0440a]"
          : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
      }`}
    >
      {/* Selected corner check badge */}
      {selected && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#f0440a] text-white shadow-xs"
        >
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
      )}

      {/* Leading icon */}
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
          selected
            ? "bg-indigo-50 text-[#f0440a]"
            : "bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-[#f0440a]"
        }`}
      >
        <IconComponent className="h-3.5 w-3.5" />
      </span>

      {/* Label */}
      <span
        className={`min-w-0 text-xs font-medium leading-snug sm:text-[13px] ${
          selected ? "font-semibold text-[#f0440a]" : "text-slate-700"
        }`}
      >
        {label}
      </span>
    </button>
  );
};

export default OnboardingOption;
