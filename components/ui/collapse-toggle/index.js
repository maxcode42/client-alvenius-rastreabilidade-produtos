import { twMerge } from "tailwind-merge";

export default function CollapseToggle({
  expanded,
  onToggle,
  title,
  className,
}) {
  return (
    <button
      type="button"
      title={title}
      aria-expanded={expanded}
      onClick={onToggle}
      className={twMerge(
        "w-5 h-5 border-2 border-blue-950/50 rounded-md flex items-center justify-center text-blue-800 hover:text-blue-950/50 transition",
        className,
      )}
    >
      <svg
        className="w-4 h-4"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d={expanded ? "M19 15l-7-7-7 7" : "M5 9l7 7 7-7"} />
      </svg>
    </button>
  );
}
