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

  return (
    <LayoutPage title={true} subTitle="Módulos">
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

        <ul className="flex w-full min-w-full flex-col">
          {itens?.defaults?.map((group, groupIndex) => {
            const items = group.item.filter((item) => item.key !== "valid");

            if (items.length === 0) return null;

            return (
              <li
                key={groupIndex}
                className={`flex h-auto w-full flex-col gap-2 lg:flex-row ${group.classCss}`}
              >
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="mb-2 flex min-h-28 w-full lg:w-1/2"
                  >
                    <ButtonsMenu
                      item={item}
                      renderType={RENDER_TYPE[item.type ?? "button"]}
                    />
                  </div>
                ))}
              </li>
            );
          })}
        </ul>
      </PanelDefault>
      <ProjectsModal {...modalProps} />
    </LayoutPage>
  );
}

export default withAuth(Modules);
