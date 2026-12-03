import CollapseToggle from "components/ui/collapse-toggle";

export default function QuantitiesPanelHeader({
  title,
  columnLabel,
  collapsible,
  expanded,
  onToggle,
}) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 py-2 w-full">
      {collapsible ? (
        <CollapseToggle
          className="justify-self-start"
          expanded={expanded}
          onToggle={onToggle}
          title={`Expandir e ocultar ${title.toLowerCase()}`}
        />
      ) : (
        <span aria-hidden="true" />
      )}

      <span className="text-center text-xs font-semibold text-stone-700 uppercase ">
        {title}
      </span>

      <span className="justify-self-end w-[46px] flex items-center justify-center text-stone-700 text-xs font-semibold tabular-nums">
        {columnLabel}
      </span>
    </div>
  );
}
