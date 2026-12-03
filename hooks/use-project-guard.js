import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  PROJECT_SELECTION_ROUTE,
  getProjectRedirect,
  requiresActiveProject,
  useProject,
} from "hooks/use-project";

export function useProjectGuard() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeProject, hydrated } = useProject();

  const ready = hydrated !== false;
  const redirect = ready ? getProjectRedirect(pathname, activeProject) : null;
  const allowed =
    !requiresActiveProject(pathname) || (ready && Boolean(activeProject?.id));

  useEffect(() => {
    if (redirect) router.replace(PROJECT_SELECTION_ROUTE);
  }, [redirect, router]);

  return { allowed };
}
