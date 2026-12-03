import { useRouter } from "next/router";

import ProcessTransferCreateLayout from "components/container/process-transfer/shared/create-layout";
import QRCodeTransfer from "components/ui/modal/qr-code-modal/qr-code-transfer";

import { formatSpoolTransferTitle } from "util/formatters/transfer";
import { QRCODE_TYPES } from "types/qr-code-reading";
import { PROCESS_FLOW } from "types/process-flow";

import {
  getTransferSuppliers,
  isTransferSaveAllowed,
  useProcessTransferCreate,
} from "hooks/use-process-transfer-create";

import api from "infra/provider/api-web";

export default function ProcessTransferCreate({
  title = "",
  info = "",
  route,
}) {
  const router = useRouter();
  const { params } = router.query;

  const routeConfig = params ? PROCESS_FLOW.route[params] : undefined;
  const routeAcronym = routeConfig?.acronym ?? "";

  const {
    data,
    setData,
    suppliers,
    loading,
    activeProject,
    openQRCode,
    openModalQRCode,
    handleConfirmClear,
    handlerData,
  } = useProcessTransferCreate({
    route,
    params,
    routeAcronym,
    readingType: QRCODE_TYPES.spool,
    ready: Boolean(params && routeAcronym),
    initialData: {
      supplier_destination: null,
      supplier_origin: null,
      spools: null,
      process: null,
      third: false,
    },
    resetClearedData: {
      supplier_destination: null,
      supplier_origin: null,
      spools: null,
      process: null,
      third: false,
    },
    getSupplierAcronyms: () => {
      if (!params || !PROCESS_FLOW.route[params]) return null;
      return {
        current: PROCESS_FLOW.route[params].acronym,
        next: PROCESS_FLOW.route[params].acronym_next,
      };
    },
    submitTransfer: (currentData, acronym, projectId) => {
      const suppliers = getTransferSuppliers(currentData);

      return api.execute[PROCESS_FLOW.route.transfer.name].process.create({
        data: {
          spools: currentData?.spools,
          process: acronym,
          third: currentData?.third ? "S" : "N",
          supplier_origin: suppliers.origin,
          supplier_destination: suppliers.destination,
        },
        params: acronym,
        projectId,
      });
    },
  });

  return (
    <ProcessTransferCreateLayout
      subTitle="Transferência"
      title={formatSpoolTransferTitle(params, title)}
      info={info}
      data={data}
      project={activeProject}
      tableItems={data?.spools}
      onReadQRCode={(e) => openModalQRCode(e)}
      onClear={(e) => handleConfirmClear(e)}
      onSave={(e) => handlerData(e)}
      clearDisabled={
        !data?.spools?.length &&
        !data?.supplier_origin &&
        !data?.supplier_destination
      }
      saveDisabled={!isTransferSaveAllowed(data, data?.spools)}
      loading={loading}
      openQRCode={openQRCode}
    >
      <QRCodeTransfer data={data} setData={setData} suppliers={suppliers} />
    </ProcessTransferCreateLayout>
  );
}
