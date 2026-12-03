import { CircleQuestionMarkIcon } from "lucide-react";

import LayoutPage from "components/layout-page";
import Separator from "components/ui/separator";
import PanelDefault from "components/ui/panel-default";
import PanelPrimary from "components/ui/panel-primary";
import HeaderPageTitle from "components/header-page-title";
import SupplierInfo from "components/ui/supplier-info";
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

        <h2 className="w-full shrink-0 text-md sm:text-lg break-all font-bold">
          FORNECEDOR
        </h2>

        <div className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 gap-2">
          <SupplierInfo title="Origem" supplier={data?.supplier_origin} />
          <SupplierInfo title="Destino" supplier={data?.supplier_destination} />
        </div>

        <p className="w-full shrink-0 flex flex-row items-center gap-2 text-sm">
          <CircleQuestionMarkIcon
            className="shrink-0 text-stone-400"
            size={18}
            aria-hidden="true"
          />
          <span className="font-semibold">Serviço realizado por terceiro?</span>
          <strong>{!data?.third ? "SIM" : "NÃO"}</strong>
        </p>

        <PanelPrimary fit className="mt-2">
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
