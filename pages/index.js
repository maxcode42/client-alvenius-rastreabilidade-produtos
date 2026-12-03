import { ListIcon } from "lucide-react";

import PanelDefault from "components/ui/panel-default";
import ButtonsMenu from "components/ui/buttons-menu";
import LayoutPage from "components/layout-page";
import Separator from "components/ui/separator";
import Button from "components/ui/button";
import ProjectBanner from "components/ui/project/project-banner";
import ProjectsModal from "components/ui/project/projects-modal";

import { useMenu } from "hooks/menu-context";
import { useProjectPicker } from "hooks/use-project-picker";

import withAuth from "../auth/auth-with";

function Home() {
  const { itens } = useMenu();
  const { activeProject, openProjects, modalProps } = useProjectPicker({
    navigateOnSelect: true,
  });

  const validateItem = itens?.defaults
    ?.flatMap((group) => group.item)
    .find((item) => item.key === "valid");
  const siteItem = itens?.defaults
    ?.flatMap((group) => group.item)
    .find((item) => item.key === "site-alvenius");

  return (
    <LayoutPage>
      <PanelDefault>
        <div className="w-full">
          <h3 className="text-2xl text-center font-semibold py-4">
            Clique no que deseja fazer
          </h3>
        </div>
        <Separator />

        {activeProject?.id && (
          <div className="w-full pb-2">
            <ProjectBanner
              project={activeProject}
              onChangeProject={openProjects}
            />
          </div>
        )}

        {!activeProject?.id && (
          <div className="w-full pb-2">
            <p
              role="status"
              className="flex min-h-14 w-full items-center rounded-sm border-l-4 border-blue-600 bg-white px-3 py-2 text-sm text-stone-700 shadow-md shadow-stone-200"
            >
              Nenhum projeto selecionado. Clique em &quot;Listar projetos&quot;
              para selecionar.
            </p>
          </div>
        )}

        <ul className="grid w-full min-w-full grid-cols-1 gap-4 lg:grid-cols-2">
          <li className="flex min-h-28 w-full">
            <Button
              type="button"
              onClick={openProjects}
              className="mt-0 h-auto min-h-28 flex-col gap-2 px-2 py-4 rounded-sm border-2 border-blue-950/50 bg-stone-100 text-lg font-semibold uppercase text-blue-950 hover:bg-blue-800 hover:text-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ListIcon className="size-8" aria-hidden="true" />
              Listar projetos
              <p className="text-xs font-normal normal-case sm:text-sm">
                Listar e selecionar o projeto / consultar spools e componentes
              </p>
            </Button>
          </li>
          {validateItem && (
            <li className="flex min-h-28 w-full">
              <ButtonsMenu item={validateItem} renderType="panel" />
            </li>
          )}
          {siteItem && (
            <li className="flex min-h-28 w-full lg:col-span-2">
              <ButtonsMenu item={siteItem} renderType="panel" />
            </li>
          )}
        </ul>
      </PanelDefault>
      <ProjectsModal {...modalProps} />
    </LayoutPage>
  );
}

export default withAuth(Home);
