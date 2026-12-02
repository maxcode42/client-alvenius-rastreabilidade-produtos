import { styleColorStatus } from "types/styles-color-status";
import { formatSixDigits } from "util/formatters/numeric";

export default function TransferHeader({
  index,
  itemStatusLength,
  statusLength,
}) {
  const isFinished = itemStatusLength === statusLength;

  return (
    <div className="flex flex-row w-full justify-between px-2">
      <div className="flex flex-col justify-center items-center text-sm sm:text-sm md:text-base text-center text-stone-800">
        <small className="px-2 bg-stone-300/50 rounded-full w-fit">
          {formatSixDigits(index + 1)}
        </small>
      </div>{" "}
      <div className="capitalize text-center min-w-20 text-xs sm:text-sm md:text-base text-stone-800">
        <span
          className={`${isFinished ? styleColorStatus("FI") : styleColorStatus("RE")} p-1 text-xs rounded-full flex flex-row justify-center items-center`}
        >
          <small>{isFinished ? "Finalizado" : "Em trânsito"}</small>
        </span>
      </div>
    </div>
  );
}
