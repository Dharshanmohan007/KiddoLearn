import { ChevronDown, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import {
  BOARD_FILTER_OPTIONS,
  DEFAULT_COURSE_FILTERS,
  PRICE_SORT_OPTIONS,
  RATING_FILTER_OPTIONS,
  SUBJECT_FILTER_OPTIONS,
  hasActiveCourseFilters,
} from "../../utils/courseFilters";

function FilterDropdown({ label, value, options, onChange, isActive }) {
  return (
    <div className="relative shrink-0">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-9 cursor-pointer appearance-none rounded-xl border pl-3 pr-8 text-xs font-semibold outline-none transition ${
          isActive
            ? "border-[#f0440a]/45 bg-[#fff6f2] text-[#f0440a]"
            : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#f0440a]/40 hover:bg-white"
        } focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15`}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-white text-slate-800"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
          isActive ? "text-[#f0440a]" : "text-slate-400"
        }`}
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * Shared dropdown toolbar for Student Courses & My Learning pages:
 * Search input + Subject, Board (CBSE / State Board), Rating, and Price sort dropdowns.
 */
export default function CourseFilterBar({
  searchQuery = "",
  onSearchChange,
  searchPlaceholder = "Search courses, standard, or mentor...",
  searchAriaLabel = "Filter courses",
  filters = DEFAULT_COURSE_FILTERS,
  onFiltersChange,
}) {
  const updateField = (key, value) => {
    onFiltersChange?.({ ...filters, [key]: value });
  };

  const showReset =
    hasActiveCourseFilters(filters) || searchQuery.trim().length > 0;

  return (
    <div className="flex w-full flex-col justify-between gap-2.5 xl:flex-row xl:items-center">
      {/* Left: Search Input */}
      <div className="relative min-w-0 flex-1 xl:max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
          aria-label={searchAriaLabel}
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
        />
      </div>

      {/* Right: 4 Dropdown Filters (Subject, Board, Rating, Price) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="hidden items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:inline-flex">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#f0440a]" />
          Filters
        </span>

        <FilterDropdown
          label="Filter by Subject"
          value={filters.subject}
          options={SUBJECT_FILTER_OPTIONS}
          onChange={(val) => updateField("subject", val)}
          isActive={filters.subject !== "all"}
        />

        <FilterDropdown
          label="Filter by Board"
          value={filters.board}
          options={BOARD_FILTER_OPTIONS}
          onChange={(val) => updateField("board", val)}
          isActive={filters.board !== "all"}
        />

        <FilterDropdown
          label="Filter by Rating"
          value={filters.rating}
          options={RATING_FILTER_OPTIONS}
          onChange={(val) => updateField("rating", val)}
          isActive={filters.rating !== "all"}
        />

        <FilterDropdown
          label="Sort by Price"
          value={filters.priceSort}
          options={PRICE_SORT_OPTIONS}
          onChange={(val) => updateField("priceSort", val)}
          isActive={filters.priceSort !== "default"}
        />

        {showReset && (
          <button
            type="button"
            onClick={() => {
              onSearchChange?.("");
              onFiltersChange?.(DEFAULT_COURSE_FILTERS);
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
