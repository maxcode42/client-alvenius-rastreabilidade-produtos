import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";

import ProcessTransferCreateLayout from "components/container/process-transfer/shared/create-layout";
import QRCodeTransfer from "components/ui/modal/qr-code-modal/qr-code-transfer";

import { QRCODE_TYPES } from "types/qr-code-reading";
import { PROCESS_FLOW } from "types/process-flow";
import { STATUS_CODE } from "types/status-code";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

import api from "infra/provider/api-web";

export default function ProcessTransferCreate({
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
  } = useQRCode();

  const { showAlert, setIsOpen: setOpenAlert } = useAlert();

  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { params } = router.query;

  const routeConfig = params ? PROCESS_FLOW.route[params] : undefined;
  const routeAcronym = routeConfig?.acronym ?? "";
  const routeName = routeAcronym ? PROCESS_FLOW.name[routeAcronym] : "";
  const [suppliers, setSuppliers] = useState(null);
  const [data, setData] = useState({
    supplier_destination: null,
    supplier_origin: null,
    spools: null,
    process: null,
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
    setQrCodeReadingType([QRCODE_TYPES.spool]);
    setCheckCodeExists(false);
    setNewStatus(null);
    setResult(null);
  }

  function clearData() {
    setQrCodeReadingType([QRCODE_TYPES.spool]);
    //setOpenAlertInfo(false);
    setCurrentSpool(null);
    setSpool(null);
    setData({
      supplier_destination: null,
      supplier_origin: null,
      spools: null,
      process: null,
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
    // const results = await api.execute[params].process.find({ params: code });
    const results = await api.execute[params].find({
      params: code,
    });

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
      ].process.create({
        data: {
          spools: data?.spools,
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
    if (!params || !PROCESS_FLOW.route[params]) return;

    const route_supplier = PROCESS_FLOW.route.supplier.name;
    const acronym = {
      current: PROCESS_FLOW.route[params].acronym,
      next: PROCESS_FLOW.route[params].acronym_next,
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
  }, [params]);

  const assignDefaultStandards = useCallback(() => {
    if (!params || !routeAcronym) return;

    setQrCodeReadingType([QRCODE_TYPES.spool]);
    setData((prev) => ({ ...prev, process: routeAcronym }));
    fetchData();

    setOnClose(() => {
      return () => {
        setOpenQRCode(false), setScannerLocked(true), resetDataDefault();
      };
    });

    setAction(() => findOnByCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData, params, routeAcronym]);

  useEffect(() => {
    if (!params || !routeAcronym) return;
    assignDefaultStandards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, params, routeAcronym]);

  // VERIFICAR A NECESSIDADE DE USAR ESSE EFFECT
  useEffect(() => {}, [data]);

  return (
    <ProcessTransferCreateLayout
      subTitle={routeName}
      title={title}
      info={info}
      data={data}
      tableItems={data?.spools}
      onReadQRCode={(e) => openModalQRCode(e)}
      onClear={(e) => handleConfirmClear(e)}
      onSave={(e) => handlerData(e)}
      clearDisabled={!data?.spools && !data?.supplier}
      saveDisabled={!data?.spools && !data?.supplier}
      loading={loading}
      openQRCode={openQRCode}
    >
      <QRCodeTransfer data={data} setData={setData} suppliers={suppliers} />
    </ProcessTransferCreateLayout>
  );
}
