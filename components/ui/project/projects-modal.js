import ModalShell, {
  ModalFooterCloseButton,
} from "components/ui/modal/modal-shell";
import { useEffect, useMemo, useState } from "react";
import { FolderXIcon } from "lucide-react";

import Badge from "components/ui/badge";
import InfoText from "components/ui/info-text";
import Search from "components/ui/search";
import Separator from "components/ui/separator";
import { filterProjects } from "util/project/filter-projects";
import { formatSixDigits } from "util/formatters/numeric";
import Button from "components/ui/button";
import { LoadingPanel } from "components/ui/loading";
import ProjectCard from "components/ui/project/project-card";

export default function ProjectsModal({
  isOpen,
  status,
  isLoading,
  onRetry,
  projects = [],
  activeProject,
  error,
  onSelect,
  onClose,
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    setQuery("");
  }, [isOpen]);

  const filtered = useMemo(
    () => filterProjects(projects, query),
    [projects, query],
  );

  if (!isOpen) return null;

  const loaded = status === "success";
  const isEmpty = status === "empty";
  const hasList = loaded && filtered.length > 0;

  function handleSelect(project) {
    onSelect?.(project);
    onClose?.();
  }

  return (
    <ModalShell
      title="Selecione o projeto"
      onClose={onClose}
      bodyClassName="flex flex-col px-3 py-3"
      toolbarClassName="px-3"
      footerClassName="pt-3"
      toolbar={
        <div className="flex flex-col gap-3 pb-3 pt-3">
          <InfoText
            textClassName="text-sm leading-5 [&_small]:text-sm"
            className="w-full rounded-md border-2 border-stone-300/50 bg-stone-100 px-3 py-2"
            aside={
              <Badge
                variant="tag"
                className="shrink-0 min-w-[4ch] justify-center rounded-full border-blue-700 bg-blue-700 px-2.5 py-0.5 text-sm leading-5 text-white tabular-nums box-content"
                aria-label={`Total de projetos: ${loaded || isEmpty ? projects.length : "indisponível"}`}
              >
                {loaded || isEmpty ? formatSixDigits(projects.length) : "—"}
              </Badge>
            }
          >
            Total de projetos
          </InfoText>
          <Search
            text={query}
            action={setQuery}
            id="projects-search"
            type="search"
            label="Buscar por código, projeto, cliente ou data"
            placeholder="Buscar projeto"
            disabled={!loaded}
            className="mt-0"
            inputClassName="bg-stone-100 shadow-none"
          />
          <Separator className="my-0" />
        </div>
      }
      footer={<ModalFooterCloseButton onClose={onClose} />}
    >
      {hasList ? null : (
        <div className="flex min-h-full flex-1 flex-col items-center justify-center">
          {(isLoading ?? (status === "loading" || status === "idle")) ? (
            <LoadingPanel title="Carregando projetos…" />
          ) : null}

          {status === "error" ? (
            <p
              role="alert"
              className="w-full rounded-sm border border-red-200 bg-red-100 px-3 py-4 text-center text-red-900"
            >
              {error || "Não foi possível carregar os projetos."}
              {onRetry ? (
                <Button
                  type="button"
                  className="mt-3 bg-white text-blue-700 border-blue-700 hover:bg-blue-50 hover:text-blue-800"
                  onClick={onRetry}
                >
                  Tentar novamente
                </Button>
              ) : null}
            </p>
          ) : null}

          {loaded && filtered.length === 0 && projects.length > 0 ? (
            <p className="w-full rounded-sm border border-dashed border-stone-300 px-3 py-8 text-center text-stone-700">
              Nenhum projeto encontrado
            </p>
          ) : null}

          {isEmpty ? (
            <div
              role="status"
              className="flex w-full flex-col items-center gap-3 rounded-sm border border-dashed border-stone-300 px-3 py-8 text-center text-stone-700"
            >
              <i className="rounded-full border-[.1rem] border-blue-400/50 bg-stone-100 p-4 shadow-lg shadow-blue-300/50">
                <FolderXIcon
                  className="size-8 text-blue-950/50"
                  aria-hidden="true"
                />
              </i>
              <p className="font-semibold">Nenhum projeto cadastrado.</p>
              <p className="text-sm">Procure o responsável pelo cadastro.</p>
            </div>
          ) : null}
        </div>
      )}

      {hasList ? (
        <ul
          role="listbox"
          aria-label="Projetos"
          className="flex flex-col gap-3"
        >
          {filtered.map((project, index) => (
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
    </ModalShell>
  );
}
