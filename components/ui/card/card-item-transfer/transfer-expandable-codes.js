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
      <div className="flex flex-row w-full gap-2 justify-start items-center">
        <p className="shrink-0 whitespace-nowrap px-2 text-xs sm:text-sm md:text-base text-left">
          <small>
            <strong>{types === "process" ? "Spools" : "Componentes"}:</strong>
          </small>
        </p>
        <Button
          type="button"
          title="Expandir detalhes"
          aria-label="Expandir detalhes"
          aria-expanded={isExpanded}
          onClick={(e) => onExpandDetails(e, itemKey)}
          className={`
            ${isExpanded ? "border-stone-300/50 mb-1" : "border-blue-600/50"}
            flex flex-col border-2 w-fit min-h-8 min-w-8 px-2 py-1 mt-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 
            bg-transparent rounded-md items-center justify-center text-blue-800 
            hover:text-blue-950/50 hover:bg-transparent focus:bg-transparent transition`}
        >
          {isExpanded ? (
            <svg
              className="size-3"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M19 15l-7-7-7 7" />
            </svg>
          ) : (
            <svg
              className="size-3"
              aria-hidden="true"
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
