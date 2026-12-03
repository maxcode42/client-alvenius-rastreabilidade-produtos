import { CircleQuestionMarkIcon } from "lucide-react";

import LayoutPage from "components/layout-page";
import Separator from "components/ui/separator";
import PanelDefault from "components/ui/panel-default";
import PanelPrimary from "components/ui/panel-primary";
import HeaderPageTitle from "components/header-page-title";
import HeaderPageText from "components/header-page-text";
import TextSupplier from "components/ui/text-supplier";
import TableTransfer from "components/ui/table-transfer";
import ProjectBanner from "components/ui/project/project-banner";
import ProcessActionBar from "components/ui/process-action-bar";

export default function ProcessTransferCreateLayout({
  subTitle = "",
  title = "",
  info = "",
  data,
  tableItems,
  tableTitle,
  onReadQRCode,
  onClear,
  onSave,
  clearDisabled = false,
  saveDisabled = false,
  loading = false,
  openQRCode = false,
  project = null,
  children,
}) {
  return (
    <LayoutPage title={true} subTitle={subTitle} fit>
      <PanelDefault fit>
        <HeaderPageTitle title={title} text={info} />

        <Separator />

        {project?.id && (
          <div className="w-full pb-2">
            <ProjectBanner project={project} />
          </div>
        )}

        <HeaderPageText>
          <h2 className="text-md sm:text-lg break-all font-bold pb-2">
            FORNECEDOR
          </h2>
          <TextSupplier title="Origem" supplier={data?.supplier_origin} />
          <br />
          <TextSupplier title="Destino" supplier={data?.supplier_destination} />
        </HeaderPageText>

        <div className={`flex flex-col justify-center gap-1 py-4`}>
          <label className="w-full flex flex-row item-center gap-2 font-semibold">
            <CircleQuestionMarkIcon
              className="text-stone-400 mr-2 mt-0.5"
              size={18}
            />
            Serviço realizado por terceiro?
          </label>
          <p className="px-8">{!data?.third ? "SIM" : "NÃO"}</p>
        </div>

        <PanelPrimary className="mt-2">
          <TableTransfer items={tableItems} title={tableTitle} />
        </PanelPrimary>

        <ProcessActionBar
          onReadQRCode={onReadQRCode}
          onClear={onClear}
          onSave={onSave}
          clearDisabled={clearDisabled}
          saveDisabled={saveDisabled}
          loading={loading}
        />
      </PanelDefault>

      {openQRCode && children}
    </LayoutPage>
  );
}
