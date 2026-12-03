import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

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
        <div className="flex w-full flex-row items-center justify-between gap-2 py-2">
          <Link
            href="/"
            className="flex min-h-11 flex-row items-center gap-2 rounded-md px-3 text-sm font-semibold text-blue-700 hover:bg-stone-100 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ArrowLeftIcon className="size-5" aria-hidden="true" />
            Início
          </Link>
        </div>
        <Separator />

        <div className="w-full pb-2">
          <ProjectBanner
            project={activeProject}
            onChangeProject={openProjects}
          />
        </div>

        <ul className="grid w-full min-w-full grid-cols-1 gap-2 lg:grid-cols-2">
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
