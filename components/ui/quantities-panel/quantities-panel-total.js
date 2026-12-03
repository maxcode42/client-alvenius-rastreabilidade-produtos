import Separator from "components/ui/separator";
import QuantityBadge from "components/ui/quantity-badge";

export default function QuantitiesPanelTotal({
  label = "TOTAL",
  value,
  expanded,
}) {
  return (
    <>
      <Separator className="via-stone-400/50 mt-2 -mb-2" />
      <div
        className={`flex flex-row w-full justify-between border-none items-center text-xs text-stone-600 font-bold tracking-wider break-words line-clamp-2 gap-2 py-2
          opacity-0
          translate-y-4
          ${expanded ? "animate-fadeInDown" : "animate-fadeInUp"}
          [animation-delay:${20}ms]
          animation-fill-mode:forwards
        `}
      >
        <span className="text-xs font-semibold text-stone-700">{label}</span>

        <div className="flex flex-row items-center gap-1 py-1">
          <QuantityBadge value={value} variant="total" />
        </div>
      </div>
    </>
  );
}
