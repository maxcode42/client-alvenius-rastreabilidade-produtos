import { useCallback, useEffect, useState } from "react";

import { STATUS_CODE } from "types/status-code";
import { PROCESS_FLOW } from "types/process-flow";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";
import { useProject } from "hooks/use-project";

import api from "infra/provider/api-web";

export function useProcessTransferCreate({
  route,
  params,
  routeAcronym,
  readingType,
  initialData,
  resetClearedData,
  getSupplierAcronyms,
  submitTransfer,
  ready = true,
  clearExtra,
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

  const { activeProject } = useProject();
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState(null);
  const [data, setData] = useState(initialData);

  function openModalQRCode(e) {
    e.preventDefault();

    setResult(null);
    setOpenQRCode(true);
    setCheckCodeExists(true);
    setScannerLocked(true);

    setSpool(null);
    setOpenAlert(false);
    setCurrentProcess(params);
  }

  function resetDataDefault() {
    setQrCodeReadingType([readingType]);
    setCheckCodeExists(false);
    setNewStatus(null);
    setResult(null);
  }

  function clearData() {
    setQrCodeReadingType([readingType]);
    setCurrentSpool(null);
    setSpool(null);
    if (clearExtra) clearExtra();
    setData(resetClearedData);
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

      if (!activeProject?.id) {
        resultMessage = "Selecione um projeto para criar a transferência.";
        return;
      }

      setLoading(true);

      const payload = { ...data };
      delete payload.process;

      const results = await submitTransfer(
        payload,
        routeAcronym,
        activeProject.id,
      );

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
    const acronym = getSupplierAcronyms();
    if (!acronym) return;

    const route_supplier = PROCESS_FLOW.route.supplier.name;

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
  }, [params]);

  const assignDefaultStandards = useCallback(() => {
    if (!ready) return;

    setQrCodeReadingType([readingType]);
    setData((prev) => ({ ...prev, process: routeAcronym }));
    fetchData();

    setOnClose(() => {
      return () => {
        setOpenQRCode(false), setScannerLocked(true), resetDataDefault();
      };
    });

    setAction(() => findOnByCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData, params, routeAcronym, ready]);

  useEffect(() => {
    if (!ready) return;
    assignDefaultStandards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, params, routeAcronym, ready]);

  return {
    data,
    setData,
    suppliers,
    loading,
    activeProject,
    openQRCode,
    openModalQRCode,
    handleConfirmClear,
    handlerData,
  };
}
