export default function TransferStatusStepper({ statusList, itemStatus }) {
  return (
    <div className="w-full flex flex-col">
      <p className="gap-1 justify-center px-2 py-2 text-xs sm:text-sm md:text-base text-left">
        <small>
          <strong>Status:</strong>
        </small>
      </p>
      <div className="flex flex-row w-full gap-1 items-center">
        {statusList.map((i, idx) => (
          <div
            key={i.acronym.concat(idx)}
            className={`relative
              ${
                itemStatus?.includes(i.acronym)
                  ? i.color
                  : "bg-stone-200 text-stone-400"
              }
              text-[0.6em] md:text-[0.8em] text-left rounded-r-full
              min-w-18 md:min-w-20 max-w-fit w-fit
              flex items-center justify-center
              py-1 pr-1 md:pr-1 -ml-4 
              ${i?.style}
            `}
          >
            {idx !== 0 && (
              <div className=" absolute left-0 top-0 h-full w-8 bg-stone-100 rounded-full -translate-x-1/2" />
            )}

            <small className="capitalize truncate relative">
              {i?.text.trim()}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}
