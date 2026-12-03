import { CheckIcon } from "lucide-react";

import { formatToPtBR } from "util/formatters/date";
import { styleColorStatus } from "types/styles-color-status";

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
    <li
      role="option"
      tabIndex={isSelected ? -1 : 0}
      aria-selected={isSelected}
      aria-disabled={isSelected ? "true" : undefined}
      onClick={isSelected ? undefined : () => onSelect?.(project)}
      onKeyDown={isSelected ? undefined : handleKeyDown}
      className={`w-full min-h-11 relative list-none rounded-sm border-2 px-3 py-2 transition
        ${
          isSelected
            ? "mt-2 cursor-not-allowed border-blue-600 bg-blue-50 text-stone-700 opacity-90"
            : `cursor-pointer border-stone-200 bg-white shadow-lg shadow-stone-200 hover:bg-stone-50 hover:shadow-md hover:shadow-blue-600/50
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600`
        }`}
    >
      <div className="flex min-w-0 flex-row flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="text-xs text-stone-600">
          {String(index + 1).padStart(6, "0")}
        </span>
        {isSelected ? (
          <span className="absolute -top-2.5 right-3 inline-flex items-center gap-1 rounded-sm bg-blue-700 px-2.5 py-0.5 text-xs font-semibold text-white">
            <CheckIcon className="size-3.5" aria-hidden="true" />
            Selecionado
          </span>
        ) : null}
        {project?.status ? (
          <span
            className={`rounded-full px-2 text-xs leading-5 font-semibold ${styleColorStatus(project.status)}`}
          >
            {project.status}
          </span>
        ) : null}
      </div>

      <p className="mt-1 font-semibold text-stone-900 break-all">
        {project?.code || project?.id}
      </p>
      {project?.name ? (
        <p className="truncate text-sm text-stone-800" title={project.name}>
          {project.name}
        </p>
      ) : null}
      {project?.client ? (
        <p className="truncate text-sm text-stone-700" title={project.client}>
          {project.client}
        </p>
      ) : null}

      {project?.dateStart || project?.dateForecast ? (
        <p className="mt-1 text-xs text-stone-700">
          {formatToPtBR(project.dateStart) ?? "--"} →{" "}
          {formatToPtBR(project.dateForecast) ?? "--"}
        </p>
      ) : null}

      {project?.description ? (
        <p className="mt-1 line-clamp-2 text-xs text-stone-700">
          {project.description}
        </p>
      ) : null}

      <div className="mt-2 flex flex-col gap-1">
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
    </li>
  );
}
