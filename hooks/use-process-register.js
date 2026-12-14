import { usePathname } from "next/navigation";
import { useEffect, useState, useCallback } from "react";

import { QRCODE_TYPES } from "types/qr-code-reading";
import { STATUS_CODE } from "types/status-code";

import { useProject } from "hooks/use-project";
import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

import api from "infra/provider/api-web";

export function useProcessRegister({ route }) {
  const {
    setQrCodeReadingType,
    setCheckCodeExists,
    setCurrentProcess,
    setScannerLocked,
    setCurrentSpool,
    setOpenQRCode,
    setNewStatus,
    currentSpool,
    setOnClose,
    openQRCode,
    setAction,
    setResult,
    setSpool,
    setItens,
    setData,
    spool,
    itens,
  } = useQRCode();

  const { showAlert, setIsOpen: setOpenAlert } = useAlert();

  const { activeProject } = useProject();
  const [loading, setLoading] = useState(false);
  const currentRoute = usePathname();

  function openModalQRCode(e) {
    e.preventDefault();

    setOpenQRCode(true);
    setCheckCodeExists(false);
    setScannerLocked(false);

    setOpenAlert(false);
    setCurrentProcess(currentRoute.replace("/", ""));
  }

  function resetDataDefault() {
    setQrCodeReadingType([QRCODE_TYPES.spool, QRCODE_TYPES.component]);
    setCheckCodeExists(false);
    setNewStatus(null);
    setResult(null);
    setData({
      accordance: true,
      reversible: false,
      qualityText: "",
    });
  }

  function clearData() {
    setCurrentSpool(null);
    resetDataDefault();
    setSpool(null);
    setItens([]);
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

  async function handleCreateRegister(e) {
    let resultMessage = "";

    try {
      e.preventDefault();

      if (!activeProject?.id) {
        resultMessage = "Selecione um projeto para realizar o cadastro.";
        return;
      }

      setLoading(true);

      const results = await api.execute[route].create({
        data: { spool: currentSpool, itens },
        projectId: activeProject.id,
      });

      resultMessage = results?.message;

      if (results?.status_code !== STATUS_CODE.CREATE) {
        return;
      }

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

  const assignDefaultStandards = useCallback(() => {
    setQrCodeReadingType([QRCODE_TYPES.spool, QRCODE_TYPES.component]);

    setOnClose(() => {
      return () => {
        setOpenQRCode(false), setScannerLocked(true), setResult(null);
      };
    });

    setAction(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    clearData();
    assignDefaultStandards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  return {
    currentSpool,
    itens,
    spool,
    loading,
    activeProject,
    openQRCode,
    openModalQRCode,
    handleConfirmClear,
    handleCreateRegister,
  };
}
