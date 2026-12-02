import { usePathname } from "next/navigation";
import { useEffect, useState, useCallback } from "react";

import LayoutPage from "components/layout-page";
import Table from "components/ui/table";
import Separator from "components/ui/separator";
import TextSpool from "components/ui/text-spool";
import PanelDefault from "components/ui/panel-default";
import PanelPrimary from "components/ui/panel-primary";
import HeaderPageTitle from "components/header-page-title";
import HeaderPageText from "components/header-page-text";
import ProcessActionBar from "components/ui/process-action-bar";
import QRCodeRegister from "components/ui/modal/qr-code-modal/qr-code-register";

import { QRCODE_TYPES } from "types/qr-code-reading";
import { STATUS_CODE } from "types/status-code";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

import api from "infra/provider/api-web";

export default function ProcessRegister({ title = "", info = "", route }) {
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

  const [loading, setLoading] = useState(false);
  const currentRoute = usePathname();

  function openModalQRCode(e) {
    e.preventDefault();

    //setResult(null);
    setOpenQRCode(true);
    setCheckCodeExists(false);
    setScannerLocked(false);

    //setSpool(null);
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
    //setQrCodeReadingType([QRCODE_TYPES.spool, QRCODE_TYPES.component]);
    //setOpenAlertInfo(false);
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
      setLoading(true);

      const results = await api.execute[route].create({
        data: { spool: currentSpool, itens },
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

    // setOnClose(() => {
    //   return () => {
    //     setOpenQRCode(false), setScannerLocked(true), resetDataDefault();
    //   };
    // });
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

  return (
    <LayoutPage title={true} subTitle={title}>
      <PanelDefault>
        <HeaderPageTitle title={"SPOOL"} text={info} />

        <Separator />

        <HeaderPageText>
          <TextSpool spool={currentSpool} />
        </HeaderPageText>

        <PanelPrimary className="mt-2">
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
      {/* </Body> */}

      {openQRCode && <QRCodeRegister />}
    </LayoutPage>
  );
}
