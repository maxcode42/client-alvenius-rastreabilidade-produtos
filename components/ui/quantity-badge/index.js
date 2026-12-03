import { twMerge } from "tailwind-merge";

import { formatSixDigits } from "util/formatters/numeric";

const VARIANTS = {
  neutral: "bg-stone-600",
  total: "bg-blue-600",
};

export default function QuantityBadge({
  value,
  variant = "neutral",
  className,
}) {
  return (
    <span
      className={twMerge(
        "flex items-center justify-center self-stretch h-[1.7em] px-2 rounded-md text-blue-100 text-xs font-semibold tabular-nums",
        VARIANTS[variant],
        className,
      )}
    >
      <small>{formatSixDigits(value || 0)}</small>
    </span>
  );
}
