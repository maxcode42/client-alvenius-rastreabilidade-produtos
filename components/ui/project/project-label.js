import { twMerge } from "tailwind-merge";
import { FolderKanbanIcon } from "lucide-react";

export default function ProjectLabel({ className, iconClassName }) {
  return (
    <p
      className={twMerge(
        "flex shrink-0 flex-row items-center gap-1 whitespace-nowrap text-xs uppercase tracking-wide text-stone-600",
        className,
      )}
    >
      <FolderKanbanIcon
        className={twMerge("size-4 text-blue-600", iconClassName)}
        aria-hidden="true"
      />
      Projeto
    </p>
  );
}
