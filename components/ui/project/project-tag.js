import { FolderKanbanIcon } from "lucide-react";

import Badge from "components/ui/badge";
import ProjectIdentity from "components/ui/project/project-identity";

export default function ProjectTag({ project, className }) {
  if (!project?.id) return null;

  return (
    <Badge
      icon={FolderKanbanIcon}
      className={`min-w-0 max-w-full sm:max-w-[20rem] ${className ?? ""}`}
    >
      <ProjectIdentity
        project={project}
        nameClassName="font-normal"
        separatorClassName="font-normal text-blue-500"
      />
    </Badge>
  );
}
