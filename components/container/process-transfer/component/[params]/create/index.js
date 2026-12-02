import { useEffect, useState, useCallback } from "react";

import ProcessTransferCreateLayout from "components/container/process-transfer/shared/create-layout";
import QRCodeTransfer from "components/ui/modal/qr-code-modal/qr-code-transfer-component";

import { QRCODE_TYPES } from "types/qr-code-reading";
import { STATUS_CODE } from "types/status-code";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

import api from "infra/provider/api-web";
import { PROCESS_FLOW } from "types/process-flow";

export default function ProcessTransferComponentCreate({
  title = "",
  info = "",
  route,
}) {
  const {
    setQrCodeReadingType,
    setCheckCodeExists,
    setCurrentProcess,
    setScannerLocked,
    setCurrentSpool,
    setOpenQRCode,
    setNewStatus,
    setOnClose,
    openQRCode,
    setAction,
    setResult,
    setSpool,
    setItens,
  } = useQRCode();

  const { showAlert, setIsOpen: setOpenAlert } = useAlert();

  const [loading, setLoading] = useState(false);

  // const router = useRouter();
  const { params } = "CA"; //router.query;

  const routeAcronym = ""; //PROCESS_FLOW.route[params].acronym;
  const routeName = ""; //PROCESS_FLOW.name[routeAcronym];
  const [suppliers, setSuppliers] = useState(null);
  const [data, setData] = useState({
    supplier_destination: null,
    supplier_origin: null,
    spools: null,
    process: null,
    itens: null,
    third: false,
  });

  function openModalQRCode(e) {
    e.preventDefault();

    setResult(null);
    setOpenQRCode(true);
    setCheckCodeExists(true);
    setScannerLocked(true);

    setSpool(null);
    setOpenAlert(false);
    // setCurrentProcess(currentRoute.replace("/", ""));
    setCurrentProcess(params);
  }

  function resetDataDefault() {
    setQrCodeReadingType([QRCODE_TYPES.component]);
    setCheckCodeExists(false);
    setNewStatus(null);
    setResult(null);
  }

  function clearData() {
    setQrCodeReadingType([QRCODE_TYPES.component]);
    //setOpenAlertInfo(false);
    setCurrentSpool(null);
    setResult(null);
    setSpool(null);
    setItens([]);
    setData({
      supplier_destination: null,
      supplier_origin: null,
      process: null,
      spools: null,
      itens: null,
      third: true,
    });
  }

  function handleConfirmClear(e) {
    e.preventDefault();

    showAlert({
      title: "Questão",
      type: "confirm",
      message: `Deseja limpar todos as informações escaneadas?`,
      action: () => {
        clearData();
      },
    });
  }

  async function findOnByCode({ code }) {
    const results = await api.execute[params].find({ params: code });

    return results?.data?.[0] ?? {};
  }

  async function handlerData(e) {
    if (!data) return;

    let resultMessage = "";

    try {
      e.preventDefault();

      setLoading(true);

      const results = await api.execute[
        PROCESS_FLOW.route.transfer.name
      ].component.create({
        data: {
          itens: data?.itens,
          process: data?.process,
          third: data?.third ? "S" : "N",
          supplier_origin: data?.supplier_origin?.code,
          supplier_destination: data?.supplier_destination.code,
        },
        params: routeAcronym,
      });

      resultMessage = results?.message;

      if (results?.status_code !== STATUS_CODE.CREATE) return;

      clearData();
    } catch (error) {
      resultMessage = "Error: Ocorreu uma falha ao gravar dados!";

      console.error(error);
    } finally {
      setLoading(false);
      showAlert({
        title: "Informação",
        type: "info",
        message: resultMessage,
      });
    }
  }

  const fetchData = useCallback(async () => {
    const route_supplier = PROCESS_FLOW.route.supplier.name;
    const acronym = {
      current: "CA", //PROCESS_FLOW.route[params].acronym,
      next: "RR", //PROCESS_FLOW.route[params].acronym_next,
    };

    const supplier_origin = await api.execute[route_supplier].read(
      acronym.current,
    );
    const supplier_destination = await api.execute[route_supplier].read(
      acronym.next,
    );

    setSuppliers({
      origin: supplier_origin,
      destination: supplier_destination,
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const assignDefaultStandards = useCallback(() => {
    setQrCodeReadingType([QRCODE_TYPES.component]);
    setData({ ...data, process: routeAcronym });
    fetchData();

    setOnClose(() => {
      return () => {
        setOpenQRCode(false), setScannerLocked(true), resetDataDefault();
      };
    });

    setAction(() => findOnByCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    assignDefaultStandards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  // VERIFICAR A NECESSIDADE DE USAR ESSE EFFECT
  useEffect(() => {}, [data]);

  return (
    <ProcessTransferCreateLayout
      subTitle={routeName}
      title={title}
      info={info}
      data={data}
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
      saveDisabled={
        !data?.itens?.length ||
        !data?.supplier_origin ||
        !data?.supplier_destination
      }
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
