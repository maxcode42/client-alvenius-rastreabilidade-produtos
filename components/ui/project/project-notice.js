import ProjectIdentity from "components/ui/project/project-identity";
import ProjectLabel from "components/ui/project/project-label";

export default function ProjectNotice({ project }) {
  if (!project?.id) return null;

  return (
    <div
      role="status"
      className="flex w-full max-w-md flex-col gap-0.5 rounded-md border border-l-4 border-blue-200 border-l-blue-600 bg-blue-50 px-3 py-2 text-left"
    >
      <ProjectLabel
        className="text-[11px] text-stone-700"
        iconClassName="size-3.5"
      />
      <div className="flex min-w-0 flex-row items-baseline gap-2">
        <ProjectIdentity
          project={project}
          idClassName="font-bold text-stone-900"
          nameClassName="text-sm text-stone-700"
        />
      </div>
    </div>
  );
}
