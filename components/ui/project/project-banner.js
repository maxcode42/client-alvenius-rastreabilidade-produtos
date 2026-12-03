import { ArrowLeftRightIcon, FolderKanbanIcon } from "lucide-react";

export default function ProjectBanner({ project, onChangeProject }) {
  if (!project?.id) return null;

  return (
    <div className="flex w-full flex-row items-center justify-between gap-2 rounded-sm border-l-4 border-blue-600 bg-white min-h-14 px-3 py-2 shadow-md shadow-stone-200">
      <div className="flex min-w-0 flex-col gap-0.5 md:flex-row md:items-center md:gap-2">
        <p className="flex shrink-0 flex-row items-center gap-1 whitespace-nowrap text-xs uppercase tracking-wide text-stone-600">
          <FolderKanbanIcon
            className="size-4 text-blue-600"
            aria-hidden="true"
          />
          Projeto
        </p>
        <strong className="whitespace-nowrap font-semibold text-stone-900">
          {project.id}
        </strong>
        {project.name ? (
          <span
            aria-hidden="true"
            className="hidden font-bold text-blue-400 md:inline"
          >
            ·
          </span>
        ) : null}
        {project.name ? (
          <span
            className="min-w-0 truncate text-sm text-stone-700"
            title={project.name}
          >
            {project.name}
          </span>
        ) : null}
      </div>
      {onChangeProject ? (
        <button
          type="button"
          aria-label="Trocar projeto"
          title="Trocar projeto"
          onClick={onChangeProject}
          className="flex min-h-11 shrink-0 flex-row items-center justify-center gap-1 rounded-md px-3 text-sm text-blue-700 hover:bg-stone-100 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ArrowLeftRightIcon className="size-4" aria-hidden="true" />
          Trocar
        </button>
      ) : null}
    </div>
  );
}
