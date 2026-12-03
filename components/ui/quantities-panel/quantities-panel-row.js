import StatusDot from "components/ui/status-dot";
import QuantityBadge from "components/ui/quantity-badge";

export default function QuantitiesPanelRow({
  name,
  description,
  acronym,
  colorClass,
  quantity,
}) {
  return (
    <div
      className={`grid grid-cols-[1fr_auto] items-center gap-1 w-full
        opacity-0
        translate-y-4
        animate-fadeInDown
        [animation-delay:${20}ms]
        animation-fill-mode:forwards
      `}
    >
      <div className="flex flex-row leading-tight items-center gap-2">
        <div className="capitalize py-1 text-center min-w-2 text-xs sm:text-sm md:text-base text-stone-800">
          <StatusDot acronym={acronym} colorClass={colorClass} />
        </div>
        <span className="text-xs font-semibold text-stone-700 capitalize">
          {name}
        </span>

        <span className="text-xs text-stone-500 line-clamp-2">
          <small>{description}</small>
        </span>
      </div>
      <div className="flex flex-row items-center gap-1 py-1">
        <QuantityBadge value={quantity} />
      </div>
    </div>
  );
}
