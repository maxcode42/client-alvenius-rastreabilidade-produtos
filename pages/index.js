// "use client";
import PanelDefault from "components/ui/panel-default";
import ButtonsMenu from "components/ui/buttons-menu";
import LayoutPage from "components/layout-page";
import Separator from "components/ui/separator";
import Button from "components/ui/button";
import ProjectBanner from "components/ui/project/project-banner";
import ProjectsModal from "components/ui/project/projects-modal";
import { ListIcon } from "lucide-react";

import { useEffect, useState } from "react";

import { useMenu } from "hooks/menu-context";
import { useProject } from "hooks/use-project";

import withAuth from "../auth/auth-with";

function Home() {
  const { itens } = useMenu();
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
    if (!hasProject) {
      loadProjects();
      setIsModalOpen(true);
    }
  }, [hasProject, loadProjects]);

  function openProjects() {
    loadProjects();
    setIsModalOpen(true);
  }

  const renderType = {
    link: "panel",
    button: "button",
  };
  return (
    <LayoutPage>
      <PanelDefault>
        <div className="w-full">
          <h3 className="text-2xl text-center font-semibold py-4">
            Clique no que deseja fazer
          </h3>
        </div>
        <Separator />

        <div className="flex w-full flex-col gap-3 pb-4">
          <ProjectBanner
            project={activeProject}
            onChangeProject={openProjects}
          />
          <Button
            type="button"
            onClick={openProjects}
            className="mt-0 h-16 rounded-sm border-2 border-blue-950/50 bg-stone-100 font-semibold uppercase text-blue-950 hover:bg-blue-800 hover:text-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ListIcon className="size-6" aria-hidden="true" />
            Listar Projetos
          </Button>
        </div>

        <ul className="flex flex-col w-full min-w-full">
          {itens?.defaults?.map((l, index) => (
            <li
              key={index}
              className={`w-full h-1/2 flex flex-col lg:flex-row gap-2 ${l.classCss}`}
            >
              {l?.item?.map((item, index) => (
                <div
                  key={`${item?.key}-${index}`}
                  className="w-full lg:w-1/2 h-32 bg-red"
                >
                  <ButtonsMenu
                    item={item}
                    renderType={renderType[item.type ?? "button"]}
                  />
                </div>
              ))}
            </li>
          ))}
        </ul>
      </PanelDefault>
      <ProjectsModal
        isOpen={isModalOpen}
        status={status}
        projects={projects}
        activeProject={activeProject}
        error={error}
        onSelect={selectProject}
        onClose={() => setIsModalOpen(false)}
      />
    </LayoutPage>
  );
}

export default withAuth(Home);
