import { CalendarDaysIcon } from "lucide-react";
import { formatDateCustom } from "util/formatters/date";

export default function TransferDates({ item }) {
  return (
    <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3 px-2 py-2">
      <p className="text-xs flex flex-col gap-1 items-start">
        <small className="flex flex-row gap-1">
          <CalendarDaysIcon
            className="size-4 text-stone-500"
            aria-hidden="true"
          />
          <strong>Início:</strong>
        </small>
        <small>{formatDateCustom(item.dateStart, item.timeStart)}</small>
      </p>
      <div className="flex flex-col items-center justify-center bg-stone-200 w-[.2rem] h-8 rounded-full" />
      <p className="text-xs flex flex-col gap-1 items-start">
        <small className="flex flex-row items-start gap-1">
          <CalendarDaysIcon
            className="size-4 text-stone-500"
            aria-hidden="true"
          />
          <strong>Finalizado:</strong>{" "}
        </small>
        <small>{formatDateCustom(item.dateEnd, item.timeEnd)}</small>
      </p>
    </div>
  );
}
