import { twMerge } from "tailwind-merge";
import { ArrowLeftRightIcon } from "lucide-react";

import Button from "components/ui/button";
import ProjectIdentity from "components/ui/project/project-identity";
import ProjectLabel from "components/ui/project/project-label";

export default function ProjectBanner({
  project,
  onChangeProject,
  compact = false,
  className,
  ...props
}) {
  if (!project?.id) return null;

  return (
    <div
      {...props}
      className={twMerge(
        "flex min-h-14 w-full flex-row items-center justify-between gap-2 rounded-sm border-l-4 border-blue-600 bg-blue-50 px-3 py-2 text-left shadow-md shadow-stone-200",
        compact &&
          "max-w-md rounded-md border border-l-4 border-blue-200 border-l-blue-600 shadow-none",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <ProjectLabel
          className={compact ? "text-[11px] text-stone-700" : undefined}
          iconClassName={compact ? "size-3.5" : undefined}
        />
        <div className="flex min-w-0 flex-row items-baseline gap-2">
          <ProjectIdentity
            project={project}
            idClassName="font-bold text-stone-900"
            nameClassName="text-sm text-stone-700"
          />
        </div>
      </div>
      {onChangeProject ? (
        <Button
          type="button"
          aria-label="Trocar projeto"
          title="Trocar projeto"
          onClick={onChangeProject}
          className="w-auto min-h-11 shrink-0 gap-1.5 px-3 text-sm border-stone-300 bg-white text-stone-900 hover:bg-stone-100 hover:text-stone-900"
        >
          <ArrowLeftRightIcon className="size-4" aria-hidden="true" />
          Trocar
        </Button>
      ) : null}
    </div>
  );
}
