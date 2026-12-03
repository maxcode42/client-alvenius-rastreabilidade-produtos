import LayoutPage from "components/layout-page";
import Table from "components/ui/table";
import Separator from "components/ui/separator";
import TextSpool from "components/ui/text-spool";
import PanelDefault from "components/ui/panel-default";
import PanelPrimary from "components/ui/panel-primary";
import HeaderPageTitle from "components/header-page-title";
import HeaderPageText from "components/header-page-text";
import ProjectBanner from "components/ui/project/project-banner";
import ProcessActionBar from "components/ui/process-action-bar";
import QRCodeRegister from "components/ui/modal/qr-code-modal/qr-code-register";

import { useProcessRegister } from "hooks/use-process-register";

export default function ProcessRegister({ title = "", info = "", route }) {
  const {
    currentSpool,
    itens,
    spool,
    loading,
    activeProject,
    openQRCode,
    openModalQRCode,
    handleConfirmClear,
    handleCreateRegister,
  } = useProcessRegister({ route });

  return (
    <LayoutPage title={true} subTitle={title} fit>
      <PanelDefault fit>
        <HeaderPageTitle title={"SPOOL"} text={info} />

        <Separator />

        <div className="w-full pb-2">
          <ProjectBanner project={activeProject} />
        </div>

        <HeaderPageText>
          <TextSpool spool={currentSpool} />
        </HeaderPageText>

        <PanelPrimary fit className="mt-2">
          <Table items={itens} />
        </PanelPrimary>

        <ProcessActionBar
          onReadQRCode={(e) => openModalQRCode(e)}
          onClear={(e) => handleConfirmClear(e)}
          onSave={(e) => handleCreateRegister(e)}
          clearDisabled={itens?.length === 0 && spool === null}
          saveDisabled={itens?.length === 0}
          loading={loading}
        />
      </PanelDefault>

      {openQRCode && <QRCodeRegister project={activeProject} />}
    </LayoutPage>
  );
}
