export default function TransferStatusStepper({ statusList, itemStatus }) {
  return (
    <div className="w-full flex flex-col">
      <p className="gap-1 justify-center px-2 py-2 text-xs sm:text-sm md:text-base text-left">
        <small>
          <strong>Status:</strong>
        </small>
      </p>
      <div className="w-full px-2 pb-2">
        <div className="flex flex-row w-full items-center">
          {statusList.map((i, idx) => (
            <div
              key={i.acronym.concat(idx)}
              className={`relative flex h-6 min-w-0 flex-1 basis-0 items-center justify-center overflow-hidden text-center font-medium leading-none whitespace-nowrap tracking-[-0.03em] text-[clamp(5px,1.6vw,9px)]
              ${
                itemStatus?.includes(i.acronym)
                  ? i.color
                  : "bg-stone-200 text-stone-500"
              }
              ${
                idx === 0
                  ? "rounded-[16px/12px] rounded-l-none pl-2 pr-1.5"
                  : "-ml-4 rounded-[16px/12px] pl-[18px] pr-1.5 [-webkit-mask-image:radial-gradient(ellipse_18px_14px_at_0_50%,transparent_97%,#000_100%)] [mask-image:radial-gradient(ellipse_18px_14px_at_0_50%,transparent_97%,#000_100%)]"
              }
              ${i?.style}
            `}
            >
              <span className="capitalize">{i?.text.trim()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
