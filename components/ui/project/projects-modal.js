import { useEffect } from "react";
import { Loader2Icon, XCircleIcon, XIcon } from "lucide-react";

import Button from "components/ui/button";
import ProjectCard from "components/ui/project/project-card";

export default function ProjectsModal({
  isOpen,
  status,
  projects = [],
  activeProject,
  error,
  onSelect,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  function handleSelect(project) {
    onSelect?.(project);
    onClose?.();
  }

  return (
    <div className="fixed inset-0 z-50 flex h-dvh w-full items-center justify-center bg-stone-900/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="projects-modal-title"
        className="relative flex h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col rounded-sm border border-stone-200 bg-white p-4 shadow-xl"
      >
        <button
          type="button"
          aria-label="Fechar janela"
          onClick={() => onClose?.()}
          className="absolute right-1 top-1 flex size-11 items-center justify-center text-stone-500 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <XIcon size={24} aria-hidden="true" />
        </button>

        <h3
          id="projects-modal-title"
          className="shrink-0 px-8 pb-2 text-center text-lg font-semibold text-stone-900 md:text-xl"
        >
          Selecione o projeto
        </h3>

        <section className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 py-2">
          {status === "loading" ? (
            <p
              role="status"
              className="flex flex-row items-center justify-center gap-2 py-8 text-stone-700"
            >
              <Loader2Icon className="size-5 animate-spin" aria-hidden="true" />
              Carregando projetos...
            </p>
          ) : null}

          {status === "error" ? (
            <p
              role="alert"
              className="rounded-sm border border-red-200 bg-red-100 px-3 py-4 text-center text-red-900"
            >
              {error || "Não foi possível carregar os projetos."}
            </p>
          ) : null}

          {status === "empty" ? (
            <p className="rounded-sm border border-dashed border-stone-300 px-3 py-8 text-center text-stone-700">
              Nenhum projeto disponível. Procure o responsável pelo cadastro.
            </p>
          ) : null}

          {status === "success" && projects.length > 0 ? (
            <ul
              role="listbox"
              aria-label="Projetos"
              className="flex flex-col gap-3 p-1"
            >
              {projects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  selected={activeProject?.id === project.id}
                  onSelect={handleSelect}
                />
              ))}
            </ul>
          ) : null}
        </section>

        <div className="w-full shrink-0 border-t border-stone-200 pt-4 pb-[env(safe-area-inset-bottom)]">
          <Button
            type="button"
            onClick={() => onClose?.()}
            className="gap-2 text-sm md:text-base"
          >
            <XCircleIcon className="size-5" aria-hidden="true" />
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}
