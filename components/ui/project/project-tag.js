import { FolderKanbanIcon } from "lucide-react";

export default function ProjectTag({ project }) {
  if (!project?.id) return null;

  return (
    <span className="inline-flex max-w-full sm:max-w-[20rem] items-center gap-1 rounded-full border border-blue-200 bg-blue-100 px-2 text-xs leading-5 font-semibold text-blue-900">
      <FolderKanbanIcon className="size-3 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">{project.id}</span>
      {project.name ? (
        <span aria-hidden="true" className="text-blue-500">
          ·
        </span>
      ) : null}
      {project.name ? (
        <span className="truncate font-normal" title={project.name}>
          {project.name}
        </span>
      ) : null}
    </span>
  );
}
