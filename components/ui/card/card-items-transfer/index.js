import { PROCESS_STATUS } from "types/process-status";

import CardItemTransfer from "../card-item-transfer";
import CardBase from "../card-base";

export default function CardItemsTransfer({ items, status, types, children }) {
  if (!items || items?.length === 0) return null;

  return (
    <ul className="lg:justify-center lg:items-center divide-y divide-stone-200 flex flex-col gap-4 py-2">
      {children}

      {items?.map((item, index) => (
        <CardBase
          key={String(item?.codigo).concat(index)}
          className={`
            w-full lg:w-1/2 min-w-0
            opacity-0
            translate-y-4
            animate-fadeInDown
            [animation-delay:${Math.min(index * 80, 800)}ms]
            animation-fill-mode:forwards
            ${
              PROCESS_STATUS?.acronym_next?.FI?.includes(item?.status_acronym)
                ? "bg-stone-300/50 shadow-none text-stone-800"
                : "bg-white"
            }
          `}
        >
          <CardItemTransfer
            item={item}
            index={index}
            status={status}
            types={types}
          />
        </CardBase>
      ))}
    </ul>
  );
}
