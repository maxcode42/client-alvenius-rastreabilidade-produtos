const DIGITS = 6;

function formatCounter(value) {
  return String(value ?? 0).padStart(DIGITS, "0");
}

const ITEMS = [
  {
    key: "inTransit",
    label: "Em Trânsito",
    color: "bg-amber-400",
    borderColor: "border-amber-400",
  },
  {
    key: "completed",
    label: "Concluído",
    color: "bg-green-500",
    borderColor: "border-green-500",
  },
  {
    key: "total",
    label: "Total",
    color: "bg-blue-600",
    borderColor: "border-blue-600",
  },
];

export default function ProjectCounters({ counters }) {
  return (
    <ul className="grid w-full grid-cols-3 gap-2">
      {ITEMS.map(({ key, label, color, borderColor }) => (
        <li
          key={key}
          className={`flex flex-col items-center gap-1 rounded-sm border-l-4 ${borderColor} bg-white px-2 py-2 shadow-md shadow-stone-200`}
        >
          <span className="flex flex-row items-center gap-1 whitespace-nowrap text-[11px] sm:text-xs text-stone-700">
            <span
              className={`size-2 rounded-full ${color}`}
              aria-hidden="true"
            />
            <span>{label}</span>
          </span>{" "}
          <span className="text-lg font-semibold text-stone-900">
            {formatCounter(counters?.[key])}
          </span>
        </li>
      ))}
    </ul>
  );
}
