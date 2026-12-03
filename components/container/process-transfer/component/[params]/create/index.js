import ProcessTransferCreateLayout from "components/container/process-transfer/shared/create-layout";
import QRCodeTransfer from "components/ui/modal/qr-code-modal/qr-code-transfer-component";

import { formatComponentTransferTitle } from "util/formatters/transfer";
import { QRCODE_TYPES } from "types/qr-code-reading";
import { PROCESS_FLOW } from "types/process-flow";

import { useQRCode } from "hooks/qr-code-context";
import {
  getTransferSuppliers,
  isTransferSaveAllowed,
  useProcessTransferCreate,
} from "hooks/use-process-transfer-create";

import api from "infra/provider/api-web";

export default function ProcessTransferComponentCreate({
  title = "",
  info = "",
  route,
}) {
  const { setResult, setItens } = useQRCode();

  const { params } = "CA";
  const routeAcronym = "";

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
    readingType: QRCODE_TYPES.component,
    initialData: {
      supplier_destination: null,
      supplier_origin: null,
      spools: null,
      process: null,
      itens: null,
      third: false,
    },
    resetClearedData: {
      supplier_destination: null,
      supplier_origin: null,
      process: null,
      spools: null,
      itens: null,
      third: false,
    },
    clearExtra: () => {
      setResult(null);
      setItens([]);
    },
    getSupplierAcronyms: () => ({
      current: "CA",
      next: "RR",
    }),
    submitTransfer: (currentData, acronym, projectId) => {
      const suppliers = getTransferSuppliers(currentData);

      return api.execute[PROCESS_FLOW.route.transfer.name].component.create({
        data: {
          itens: currentData?.itens,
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
      title={formatComponentTransferTitle(title)}
      info={info}
      data={data}
      project={activeProject}
      tableItems={data?.itens}
      tableTitle="Componentes"
      onReadQRCode={(e) => openModalQRCode(e)}
      onClear={(e) => handleConfirmClear(e)}
      onSave={(e) => handlerData(e)}
      clearDisabled={
        !data?.itens?.length &&
        !data?.supplier_origin &&
        !data?.supplier_destination
      }
      saveDisabled={!isTransferSaveAllowed(data, data?.itens)}
      loading={loading}
      openQRCode={openQRCode}
    >
      <QRCodeTransfer
        data={data}
        setData={setData}
        suppliers={suppliers}
        types="componente"
      />
    </ProcessTransferCreateLayout>
  );
}
