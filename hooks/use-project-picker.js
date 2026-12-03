import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { useProject } from "hooks/use-project";

export const PROCESSES_ROUTE = "/processes";

export function useProjectPicker({ navigateOnSelect = false }) {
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

  const openProjects = useCallback(() => {
    setIsModalOpen(true);
    loadProjects();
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
      isLoading: status === "loading" || status === "idle",
      onRetry: loadProjects,
      projects,
      activeProject,
      error,
      onSelect: handleSelect,
      onClose: () => setIsModalOpen(false),
    },
  };
}
