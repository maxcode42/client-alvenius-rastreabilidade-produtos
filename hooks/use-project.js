"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import api from "infra/provider/api-web";
import { useAuth } from "auth/auth-context";
import { isValidProjectId } from "util/project";

const STORAGE_KEY = "rastreabilidade:active-project";
const HTTP_ERROR_STATUS = 400;

export const PROJECT_SELECTION_ROUTE = "/";

export const PROJECT_ROUTES = [
  "/register",
  "/transfer",
  "/boilermaking",
  "/coating",
  "/painting",
  "/processes",
];

export function requiresActiveProject(pathname) {
  if (typeof pathname !== "string") return false;

  return PROJECT_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function getProjectRedirect(pathname, activeProject) {
  if (activeProject?.id || !requiresActiveProject(pathname)) return null;

  return PROJECT_SELECTION_ROUTE;
}

function readStored() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const project = raw ? JSON.parse(raw) : null;

    return isValidProjectId(project?.id) ? project : null;
  } catch {
    return null;
  }
}

function writeStored(project) {
  try {
    if (project) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // sessionStorage indisponível: mantém apenas o estado em memória
  }
}

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const { user } = useAuth();

  const [activeProject, setActiveProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const hadUser = useRef(false);

  useEffect(() => {
    setActiveProject(readStored());
    setHydrated(true);
  }, []);

  const clearProject = useCallback(() => {
    writeStored(null);
    setActiveProject(null);
  }, []);

  useEffect(() => {
    if (user) {
      hadUser.current = true;
      return;
    }

    if (hadUser.current) {
      hadUser.current = false;
      clearProject();
      setProjects([]);
      setStatus("idle");
      setError(null);
    }
  }, [user, clearProject]);

  const selectProject = useCallback((project) => {
    if (!isValidProjectId(project?.id)) return;

    writeStored(project);
    setActiveProject(project);
  }, []);

  const loadProjects = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const result = await api.execute.project.read();

      if (result?.status_code >= HTTP_ERROR_STATUS) {
        setError(result.message || "Não foi possível carregar os projetos.");
        setStatus("error");
        return;
      }

      const list = Array.isArray(result?.data) ? result.data : [];

      setProjects(list);
      setStatus(list.length ? "success" : "empty");
    } catch (err) {
      setError(err?.message || "Não foi possível carregar os projetos.");
      setStatus("error");
    }
  }, []);

  const value = useMemo(
    () => ({
      activeProject,
      hydrated,
      projects,
      status,
      error,
      selectProject,
      clearProject,
      loadProjects,
    }),
    [
      activeProject,
      hydrated,
      projects,
      status,
      error,
      selectProject,
      clearProject,
      loadProjects,
    ],
  );

  return (
    <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
  );
}

export function useActiveProject() {
  return useContext(ProjectContext)?.activeProject ?? null;
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error("useProject must be used inside ProjectProvider");
  }
  return ctx;
}
