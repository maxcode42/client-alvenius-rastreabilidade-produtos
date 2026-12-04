import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "auth/auth-context";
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

  const auth = useAuth();
  const isUnauthenticated = auth ? auth.loading || !auth.user : false;

  const ready = hydrated !== false;
  const redirect =
    ready && !isUnauthenticated
      ? getProjectRedirect(pathname, activeProject)
      : null;
  const allowed =
    isUnauthenticated ||
    !requiresActiveProject(pathname) ||
    (ready && Boolean(activeProject?.id));

  useEffect(() => {
    if (redirect) router.replace(PROJECT_SELECTION_ROUTE);
  }, [redirect, router]);

  return { allowed };
}
