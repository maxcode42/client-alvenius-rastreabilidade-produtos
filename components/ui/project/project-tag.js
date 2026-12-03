import { FolderKanbanIcon } from "lucide-react";

import Badge from "components/ui/badge";
import ProjectIdentity from "components/ui/project/project-identity";

export default function ProjectTag({ project }) {
  if (!project?.id) return null;

  return (
    <Badge icon={FolderKanbanIcon} className="max-w-full sm:max-w-[20rem]">
      <ProjectIdentity
        project={project}
        nameClassName="font-normal"
        separatorClassName="font-normal text-blue-500"
      />
    </Badge>
  );
}
