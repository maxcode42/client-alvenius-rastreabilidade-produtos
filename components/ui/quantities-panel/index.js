import { useState } from "react";

import QuantitiesPanelHeader from "./quantities-panel-header";
import QuantitiesPanelRow from "./quantities-panel-row";
import QuantitiesPanelTotal from "./quantities-panel-total";

export default function QuantitiesPanel({
  title,
  columnLabel = "QTD.",
  items,
  total,
  totalLabel,
  collapsible = true,
  defaultOpen = false,
  hideWhenEmpty = false,
}) {
  const [isExpanded, setIsExpanded] = useState(defaultOpen);

  if (hideWhenEmpty && !items?.length) return null;

  const open = !collapsible || isExpanded;

  return (
    <ul
      className={`w-full lg:w-1/2 divide-y divide-stone-200 flex flex-col gap-4 py-2
      opacity-0
              translate-y-4
              animate-fadeInDown
              [animation-delay:${Math.min(120)}ms]
              animation-fill-mode:forwards
    `}
    >
      <li
        className={`flex flex-col divide-y divide-stone-200 rounded-sm bg-stone-200/50  
    items-center justify-center px-4 py-2 mt-4 gap-1 w-full max-w-full shadow-md shadow-stone-300
    tracking-wider`}
      >
        <QuantitiesPanelHeader
          title={title}
          columnLabel={columnLabel}
          collapsible={collapsible}
          expanded={isExpanded}
          onToggle={() => setIsExpanded(!isExpanded)}
        />

        {open &&
          items?.map((item) => (
            <QuantitiesPanelRow
              key={item?.key ?? item?.status_acronym ?? item?.name}
              name={item?.name}
              description={item?.description}
              acronym={item?.status_acronym}
              colorClass={item?.colorClass}
              quantity={item?.quantity}
            />
          ))}

        <QuantitiesPanelTotal
          label={totalLabel}
          value={total}
          expanded={open}
        />
      </li>
    </ul>
  );
}
