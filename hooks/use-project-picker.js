import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useProject } from "hooks/use-project";

export const PROCESSES_ROUTE = "/processes";

export function useProjectPicker({
  autoOpen = false,
  navigateOnSelect = false,
}) {
  const router = useRouter();
  const {
    activeProject,
    projects,
    status,
    error,
    selectProject,
    loadProjects,
  } = useProject();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const hasProject = Boolean(activeProject?.id);

  useEffect(() => {
    if (autoOpen && !hasProject) {
      loadProjects();
      setIsModalOpen(true);
    }
  }, [autoOpen, hasProject, loadProjects]);

  const openProjects = useCallback(() => {
    loadProjects();
    setIsModalOpen(true);
  }, [loadProjects]);

  const handleSelect = useCallback(
    (project) => {
      selectProject(project);
      if (navigateOnSelect) router?.push(PROCESSES_ROUTE);
    },
    [selectProject, navigateOnSelect, router],
  );

  return {
    activeProject,
    openProjects,
    modalProps: {
      isOpen: isModalOpen,
      status,
      projects,
      activeProject,
      error,
      onSelect: handleSelect,
      onClose: () => setIsModalOpen(false),
    },
  };
}
