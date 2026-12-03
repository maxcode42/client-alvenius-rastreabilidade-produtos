import { FolderKanbanIcon } from "lucide-react";

export default function ProjectNotice({ project }) {
  if (!project?.id) return null;

  return (
    <div
      role="status"
      className="flex w-full max-w-md flex-col gap-0.5 rounded-md border border-l-4 border-blue-200 border-l-blue-600 bg-blue-50 px-3 py-2 text-left"
    >
      <p className="flex flex-row items-center gap-1 text-[11px] uppercase tracking-wide text-stone-700">
        <FolderKanbanIcon
          className="size-3.5 text-blue-600"
          aria-hidden="true"
        />
        Projeto
      </p>
      <div className="flex min-w-0 flex-row items-baseline gap-2">
        <strong className="whitespace-nowrap font-bold text-stone-900">
          {project.id}
        </strong>
        {project.name ? (
          <span aria-hidden="true" className="font-bold text-blue-400">
            ·
          </span>
        ) : null}
        {project.name ? (
          <span
            className="truncate text-sm text-stone-700"
            title={project.name}
          >
            {project.name}
          </span>
        ) : null}
      </div>
    </div>
  );
}
