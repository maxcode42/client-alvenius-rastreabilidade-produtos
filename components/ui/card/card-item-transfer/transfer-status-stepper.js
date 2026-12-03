export default function TransferStatusStepper({ statusList, itemStatus }) {
  return (
    <div className="w-full flex flex-col">
      <p className="gap-1 justify-center px-2 py-2 text-xs sm:text-sm md:text-base text-left">
        <small>
          <strong>Status:</strong>
        </small>
      </p>
      <div className="w-full overflow-x-auto px-2 pb-2">
        <div className="flex flex-row w-max min-w-full gap-1 items-center pl-4 pr-4 md:w-full md:flex-wrap md:gap-y-1 md:pl-0 md:pr-0">
          {statusList.map((i, idx) => (
            <div
              key={i.acronym.concat(idx)}
              className={`relative
              ${
                itemStatus?.includes(i.acronym)
                  ? i.color
                  : "bg-stone-200 text-stone-600"
              }
              text-[11px] md:text-xs text-center leading-tight md:rounded-full md:ml-0 md:px-2 rounded-r-full
              min-w-[76px] md:min-w-28 md:flex-auto shrink-0
              flex items-center justify-center
              py-1 pr-1 -ml-4 
              ${i?.style}
            `}
            >
              {idx !== 0 && (
                <div className="absolute left-0 top-0 h-full w-8 bg-stone-100 rounded-full -translate-x-1/2 md:hidden" />
              )}

              <small className="capitalize relative break-words px-1">
                {i?.text.trim()}
              </small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
