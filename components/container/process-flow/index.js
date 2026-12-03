import { useState } from "react";
import { ArchiveXIcon } from "lucide-react";

import LayoutPage from "components/layout-page";
import Toggle from "components/ui/toggle";
import Loading from "components/ui/loading";
import Separator from "components/ui/separator";
import CardItems from "components/ui/card/card-items";
import PanelDefault from "components/ui/panel-default";
import PanelPrimary from "components/ui/panel-primary";
import HeaderPageTitle from "components/header-page-title";
import QRCodeFlow from "components/ui/modal/qr-code-modal/qr-code-flow";
import QuantitiesPanel from "components/ui/quantities-panel";
import HeaderPageButtons from "components/header-page-buttons";
import ProjectBanner from "components/ui/project/project-banner";

import { useProcessFlow } from "hooks/use-process-flow";
import { useProject } from "hooks/use-project";

export default function ProcessFlow({ info = "", route }) {
  const {
    routeName,
    searchText,
    setSearchText,
    loading,
    itens,
    itensFiltered,
    quantities,
    openQRCode,
    openModalQRCode,
  } = useProcessFlow({ route });

  const { activeProject } = useProject();
  const [enabled, setEnabled] = useState(false);

  return (
    <LayoutPage title={true} subTitle={routeName} fit>
      <PanelDefault fit>
        <HeaderPageTitle title={"Processo"} text={info} />

        <div className="w-full">
          <ProjectBanner project={activeProject} />
        </div>

        <HeaderPageButtons
          searchText={searchText}
          setSearchText={setSearchText}
          openModalQRCode={openModalQRCode}
        />

        <Separator />

        <PanelPrimary fit className="border-none">
          {(loading || !itens) && <Loading />}

          {((!loading && itens?.length === 0) ||
            itensFiltered?.length === 0) && (
            <div
              className={`w-full h-full flex flex-col min-h-72 flex-1 px-2 py-8 gap-8 border-blue-300/50 border-2 rounded-md text-center
                            opacity-0
                            translate-y-4
                            animate-scaleInCenter
                            [animation-delay:${120}ms]
                            animation-fill-mode:forwards
                          `}
            >
              <div
                className={`flex flex-col justify-center items-center
                              opacity-0
                            translate-y-4
                            animate-scaleInCenter
                            [animation-delay:${600}ms]
                            animation-fill-mode:forwards
                          `}
              >
                <i className="border-[.1rem] border-blue-400/50 rounded-full p-6 shadow-lg bg-stone-100 shadow-blue-300/50">
                  <ArchiveXIcon className="size-8 text-blue-950/50 " />
                </i>
              </div>
              <p className="font-semibold text-blue-950/50 px-4">
                {activeProject?.id && itens?.length === 0
                  ? "Nenhum item neste projeto."
                  : "Nenhum registro cadastrado ou encontrado no sistema!"}
              </p>
            </div>
          )}

          {!loading && (
            <CardItems items={itensFiltered} enabled={enabled}>
              <QuantitiesPanel
                title="Processos"
                items={quantities?.items}
                total={quantities?.total}
              />

              <div className="md:w-1/2 flex flex-row items-center px-4 md:px-4 py-2 bg-stone-200/50 rounded-sm shadow-md shadow-stone-300">
                <Toggle
                  enabled={enabled}
                  onChange={setEnabled}
                  label={`Click para ${enabled ? "ocultar" : " exibir"} histórico de sucata`}
                />
              </div>
            </CardItems>
          )}
        </PanelPrimary>
      </PanelDefault>

      {openQRCode && <QRCodeFlow />}
    </LayoutPage>
  );
}
