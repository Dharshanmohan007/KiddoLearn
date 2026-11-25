import { AlertCircle } from "lucide-react";
import OnboardingOption from "./OnboardingOption";

const COLUMN_CLASSES = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-5",
};

export const OnboardingQuestion = ({ question, value, error, onChange }) => {
  const {
    id,
    label,
    helperText,
    type = "single",
    options = [],
    columns = 3,
    placeholder = "",
    min,
    max,
    step,
    rows = 4,
    maxLength,
    suggestions = [],
    quickPicks = [],
  } = question;

  const gridClass = COLUMN_CLASSES[columns] || COLUMN_CLASSES[3];

  const handleSingleSelect = (optionValue) => {
    onChange(id, optionValue);
  };

  const handleMultipleSelect = (optionValue) => {
    const currentValues = Array.isArray(value) ? value : [];
    const exists = currentValues.includes(optionValue);
    const nextValues = exists
      ? currentValues.filter((item) => item !== optionValue)
      : [...currentValues, optionValue];
    onChange(id, nextValues);
  };

  const inputBaseClass = `w-full rounded-xl border bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 ${
    error
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-[#f0440a] focus:ring-[#f0440a]/15"
  }`;

  return (
    <div className="space-y-2.5">
      <div>
        <label
          htmlFor={type === "text" || type === "number" || type === "textarea" || type === "dropdown" ? `onboarding-${id}` : undefined}
          className="block text-sm font-semibold text-slate-900"
        >
          {label}
          {question.required && <span className="ml-1 text-[#f0440a]">*</span>}
        </label>
        {helperText && (
          <p className="mt-0.5 text-xs text-slate-500">{helperText}</p>
        )}
      </div>

      {/* Single selection cards */}
      {type === "single" && (
        <div className={`grid gap-2.5 ${gridClass}`}>
          {options.map((opt) => (
            <OnboardingOption
              key={opt.value}
              label={opt.label}
              icon={opt.icon}
              selected={value === opt.value}
              onClick={() => handleSingleSelect(opt.value)}
            />
          ))}
        </div>
      )}

      {/* Multiple selection cards */}
      {type === "multiple" && (
        <div className={`grid gap-2.5 ${gridClass}`}>
          {options.map((opt) => {
            const selected = Array.isArray(value) && value.includes(opt.value);
            return (
              <OnboardingOption
                key={opt.value}
                label={opt.label}
                icon={opt.icon}
                selected={selected}
                onClick={() => handleMultipleSelect(opt.value)}
              />
            );
          })}
        </div>
      )}

      {/* Text input with optional quick suggestion cards */}
      {type === "text" && (
        <div className="space-y-2.5">
          <input
            id={`onboarding-${id}`}
            type="text"
            value={value ?? ""}
            placeholder={placeholder}
            maxLength={maxLength}
            onChange={(e) => onChange(id, e.target.value)}
            className={inputBaseClass}
          />
          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {suggestions.map((item) => (
                <div key={item.label} className="w-auto">
                  <OnboardingOption
                    compact
                    label={item.label}
                    icon={item.icon}
                    selected={(value ?? "").trim() === item.label}
                    onClick={() => onChange(id, item.label)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Number input with optional quick-pick cards */}
      {type === "number" && (
        <div className="space-y-3">
          <input
            id={`onboarding-${id}`}
            type="number"
            value={value ?? ""}
            min={min}
            max={max}
            step={step ?? 1}
            placeholder={placeholder}
            onChange={(e) => onChange(id, e.target.value)}
            className={inputBaseClass}
          />
          {quickPicks.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {quickPicks.map((pick) => {
                const numericVal =
                  value === "" || value === null || value === undefined
                    ? NaN
                    : Number(value);
                return (
                  <OnboardingOption
                    key={pick.label}
                    compact
                    label={pick.label}
                    icon={pick.icon}
                    selected={numericVal === pick.value}
                    onClick={() => onChange(id, pick.value)}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Dropdown */}
      {type === "dropdown" && (
        <select
          id={`onboarding-${id}`}
          value={value ?? ""}
          onChange={(e) => onChange(id, e.target.value)}
          className={inputBaseClass}
        >
          <option value="">{placeholder || "Select an option..."}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {/* Textarea */}
      {type === "textarea" && (
        <div>
          <textarea
            id={`onboarding-${id}`}
            rows={rows}
            value={value ?? ""}
            maxLength={maxLength}
            placeholder={placeholder}
            onChange={(e) => onChange(id, e.target.value)}
            className={`${inputBaseClass} resize-y`}
          />
          {maxLength && (
            <div className="mt-1 flex justify-end text-[11px] text-slate-400">
              {(value ?? "").length} / {maxLength}
            </div>
          )}
        </div>
      )}

      {/* Inline validation error */}
      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-red-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export default OnboardingQuestion;
