import { ArrowLeftRightIcon } from "lucide-react";

import Button from "components/ui/button";
import ProjectIdentity from "components/ui/project/project-identity";
import ProjectLabel from "components/ui/project/project-label";

export default function ProjectBanner({ project, onChangeProject }) {
  if (!project?.id) return null;

  return (
    <div className="flex w-full flex-row items-center justify-between gap-2 rounded-sm border-l-4 border-blue-600 bg-white min-h-14 px-3 py-2 shadow-md shadow-stone-200">
      <div className="flex min-w-0 flex-col gap-0.5 md:flex-row md:items-center md:gap-2">
        <ProjectLabel />
        <ProjectIdentity
          project={project}
          idClassName="font-semibold text-stone-900"
          nameClassName="text-sm text-stone-700"
          separatorClassName="hidden md:inline"
        />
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
