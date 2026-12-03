import { CheckIcon } from "lucide-react";

import { formatToPtBR } from "util/formatters/date";
import Badge from "components/ui/badge";
import CardBase from "components/ui/card/card-base";
import CardItemsHeader from "components/ui/card/card-items-header";
import CardItemsDate from "components/ui/card/card-items-date";

function progressOf(spools) {
  const total = Number(spools?.total) || 0;
  const done = Number(spools?.done) || 0;
  const given = Number(spools?.percent);
  const percent = Number.isFinite(given)
    ? given
    : total
      ? Math.round((done / total) * 100)
      : 0;

  return { total, done, percent: Math.min(100, Math.max(0, percent)) };
}

export default function ProjectCard({
  project,
  index = 0,
  selected,
  onSelect,
}) {
  const { total, done, percent } = progressOf(project?.spools);

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect?.(project);
    }
  }

  const isSelected = Boolean(selected);

  return (
    <CardBase
      role="option"
      tabIndex={isSelected ? -1 : 0}
      aria-selected={isSelected}
      aria-disabled={isSelected ? "true" : undefined}
      onClick={isSelected ? undefined : () => onSelect?.(project)}
      onKeyDown={isSelected ? undefined : handleKeyDown}
      className={`w-full min-h-11 list-none rounded-md ${
        isSelected
          ? "cursor-not-allowed border-blue-600 bg-blue-50 text-stone-700 opacity-90 shadow-none hover:bg-blue-50 hover:shadow-none"
          : "cursor-pointer bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      }`}
    >
      <CardItemsHeader
        index={index}
        text=""
        status={project?.status}
        acronym={project?.status}
        className="flex-wrap items-center gap-y-1"
        middle={
          isSelected ? (
            <Badge
              variant="solid"
              icon={CheckIcon}
              iconClassName="size-3.5"
              className="rounded-md px-2 py-1 leading-4"
            >
              Selecionado
            </Badge>
          ) : null
        }
      />

      <p className="w-full px-2 py-2 text-left text-xs sm:text-sm md:text-base break-all">
        <strong>Código: </strong>
        {project?.code || project?.id}
      </p>

      {project?.name ? (
        <p
          className="w-full truncate px-2 text-left text-xs sm:text-sm md:text-base"
          title={project.name}
        >
          <strong>Projeto: </strong>
          {project.name}
        </p>
      ) : null}
      {project?.client ? (
        <p
          className="w-full truncate px-2 text-left text-xs sm:text-sm md:text-base"
          title={project.client}
        >
          <strong>Cliente: </strong>
          {project.client}
        </p>
      ) : null}

      {project?.dateStart || project?.dateForecast ? (
        <CardItemsDate
          item={{
            dateStart: project.dateStart,
            dateEnd: project.dateForecast,
          }}
          labelEnd="Previsão:"
          formatDate={(date) => formatToPtBR(date) ?? "‒‒/‒‒/‒‒‒‒"}
        />
      ) : null}

      {project?.description ? (
        <p className="w-full px-2 py-1 text-left text-xs sm:text-sm md:text-base line-clamp-2">
          <strong>Descrição: </strong>
          {project.description}
        </p>
      ) : null}

      <div className="mt-1 flex flex-col gap-1 px-2 pb-1">
        <span className="text-xs text-stone-700">
          {`${done} / ${total} (${percent}%)`}
        </span>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progresso de spools"
          className="h-2 w-full overflow-hidden rounded-full bg-stone-200"
        >
          <div
            className="h-full bg-blue-600"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </CardBase>
  );
}
