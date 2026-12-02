import React from "react";
import { Star } from "lucide-react";

/**
 * Renders 5 stars with full, half, and empty states based on numeric rating (0..5).
 */
export default function StarRating({
  rating = 0,
  sizeClass = "h-3.5 w-3.5",
  className = "",
}) {
  const numeric = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {Array.from({ length: 5 }, (_, i) => {
        const diff = numeric - i;
        if (diff >= 0.75) {
          return (
            <Star
              key={i}
              className={`${sizeClass} fill-amber-400 text-amber-400`}
            />
          );
        }
        if (diff >= 0.25) {
          return (
            <span key={i} className={`relative inline-block ${sizeClass}`}>
              <Star className={`${sizeClass} text-slate-200`} />
              <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
                <Star className={`${sizeClass} fill-amber-400 text-amber-400`} />
              </span>
            </span>
          );
        }
        return <Star key={i} className={`${sizeClass} text-slate-200`} />;
      })}
    </div>
  );
}
