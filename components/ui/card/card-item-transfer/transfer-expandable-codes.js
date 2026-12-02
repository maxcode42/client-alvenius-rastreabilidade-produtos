import Button from "components/ui/button";

export default function TransferExpandableCodes({
  item,
  index,
  types,
  expandItemIndex,
  onExpandDetails,
}) {
  const itemKey = String(item?.code).concat(index);
  const isExpanded = String(expandItemIndex) === itemKey;

  return (
    <div>
      <div className="flex flex-row w-full gap-4 justify-start items-center">
        <p
          className={`${types === "process" ? "w-10 lg:w-12" : "w-16 lg:w-24"} px-2 text-xs sm:text-sm md:text-base text-left`}
        >
          <small>
            <strong>{types === "process" ? "Spools" : "Componentes"}:</strong>
          </small>
        </p>
        <Button
          type="button"
          title="Expandir detalhes"
          onClick={(e) => onExpandDetails(e, itemKey)}
          className={`
            ${isExpanded ? "border-stone-300/50 mb-1" : "border-blue-600/50"}
            flex flex-col border-2 w-fit px-2 py-1 mt-0 border-2 
            bg-transparent rounded-md items-center justify-center text-blue-800 
            hover:text-blue-950/50 hover:bg-transparent focus:bg-transparent transition`}
        >
          {isExpanded ? (
            <svg
              className="w-2 h-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M19 15l-7-7-7 7" />
            </svg>
          ) : (
            <svg
              className="w-2 h-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M5 9l7 7 7-7" />
            </svg>
          )}
        </Button>
      </div>
      {expandItemIndex &&
        item?.codes?.map((code, codeIndex) => (
          <div
            key={code.concat(codeIndex)}
            className={`grid grid-cols-[1fr_auto] items-center gap-1 w-full
              opacity-0
              translate-y-4
              animate-fadeInDown
              [animation-delay:${20}ms]
              animation-fill-mode:forwards
            `}
          >
            <p
              key={String(codeIndex).concat(code)}
              className="w-full flex flex-col px-4 text-xs sm:text-sm md:text-base text-left"
            >
              <small>
                <strong>codigo:</strong> {code}
              </small>
            </p>
          </div>
        ))}
    </div>
  );
}
