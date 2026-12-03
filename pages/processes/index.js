import PanelDefault from "components/ui/panel-default";
import ButtonsMenu from "components/ui/buttons-menu";
import LayoutPage from "components/layout-page";
import Separator from "components/ui/separator";
import ProjectBanner from "components/ui/project/project-banner";
import ProjectsModal from "components/ui/project/projects-modal";

import { useMenu } from "hooks/menu-context";
import { useProjectPicker } from "hooks/use-project-picker";

import withAuth from "../../auth/auth-with";

const RENDER_TYPE = {
  link: "panel",
  button: "button",
};

function Modules() {
  const { itens } = useMenu();
  const { activeProject, openProjects, modalProps } = useProjectPicker({});
  const modules = (itens?.defaults ?? [])
    .flatMap((group) => group.item)
    .filter((item) => item.key !== "site-alvenius");

  return (
    <LayoutPage title={true} subTitle="Processos">
      <PanelDefault>
        <div className="w-full">
          <h3 className="text-2xl text-center font-semibold py-4">
            Clique no que deseja fazer
          </h3>
        </div>
        <Separator />

        <div className="w-full pb-2">
          <ProjectBanner
            project={activeProject}
            onChangeProject={openProjects}
          />
        </div>

        <ul className="grid w-full min-w-full grid-cols-1 gap-4 lg:grid-cols-2">
          {modules.map((item, index) => (
            <li
              key={item.key}
              className={`flex min-h-28 w-full ${
                modules.length % 2 === 1 && index === modules.length - 1
                  ? "lg:col-span-2"
                  : ""
              }`}
            >
              <ButtonsMenu
                item={item}
                renderType={RENDER_TYPE[item.type ?? "button"]}
              />
            </li>
          ))}
        </ul>
      </PanelDefault>
      <ProjectsModal {...modalProps} />
    </LayoutPage>
  );
}

export default withAuth(Modules);
