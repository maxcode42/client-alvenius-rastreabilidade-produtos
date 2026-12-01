import { useCallback, useEffect, useMemo, useRef } from "react";

import QRCode from "components/ui/qr-code";

import {
  formatObjectComponent,
  formatObjectSpool,
} from "util/formatters/parseQRCode";
import { validateFieldsComponent } from "util/validate";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

import { PRODUCTS_TYPES } from "types/acronyms-tubes";
import { QRCODE_TYPES } from "types/qr-code-reading";
import { PROCESS_FLOW } from "types/process-flow";
import { formatCodeDefault } from "util/formatters/code";

import beepCapture from "assets/audio/beep_03.wav";
import beepError from "assets/audio/beep_error_03.wav";

export default function QRCodeBase({ children }) {
  const {
    setQrCodeReadingType,
    qrCodeReadingType,
    setScannerLocked,
    checkCodeExists,
    setCurrentSpool,
    currentProcess,
    setPendingItem,
    currentSpool,
    pendingItem,
    openQRCode,
    setSpool,
    setItens,
    result,
    setResult,
    action,
    spool,
  } = useQRCode();

  const {
    isOpen: openAlert,
    setIsOpen: setOpenAlert,
    setMessage,
    setTitle,
    setType,
    setActionClose,
  } = useAlert();

  const productsTypes = useMemo(() => PRODUCTS_TYPES, []);
  const processingRef = useRef(false);
  const openAlertRef = useRef(openAlert);

  const audioRef = useRef(null);

  useEffect(() => {
    openAlertRef.current = openAlert;
  }, [openAlert]);

  const checkIfCodeExists = useCallback(
    async (code) => {
      if (!checkCodeExists && qrCodeReadingType.length > 1) return true;
      code = code.slice(0, 15);
      let results = null;

      if (checkCodeExists && code) {
        const response = await action({ code });

        results = (await response?.codigo) === code ? response : null;
      } else {
        results = currentSpool?.codigo === code ? currentSpool : null;
      }

      if (!results) {
        if (checkCodeExists) {
          setMessage(
            `O código escaneado sem cadastrado ou não foi encontrado no sistema`,
          );
          setCurrentSpool(null);
        } else {
          setMessage(
            `O código escaneado é diferente, para continuar ler o QRCode do SPOOL código: ${formatCodeDefault(currentSpool?.codigo)}`,
          );
        }
        setSpool(null);
      }

      return results;
    },
    [
      action,
      checkCodeExists,
      currentSpool,
      qrCodeReadingType,
      setCurrentSpool,
      setMessage,
      setSpool,
    ],
  );

  const parseQrSpoolToJson = () => {
    // if (!result || currentSpool !== null) {
    //   return;
    // }
    if (!result) {
      return;
    }

    const parsedSpool = formatObjectSpool(result);

    if (!parsedSpool) {
      setMessage(
        "Ler um QRCode de SPOOL! Este QRCODE está danificado ou é inválido!",
      );

      setSpool(null);

      if (checkCodeExists) setCurrentSpool(null);

      return null;
    }

    return parsedSpool;
  };

  const parseQrTextToJson = () => {
    if (!result) {
      return;
    }
    const parsedComponent = formatObjectComponent(result);

    if (!parsedComponent.COD_PRODUTO) {
      setMessage(
        "Ler um QRCode de COMPONENTE! Este QRCODE está danificado ou é inválido!",
      );

      return null;
    }

    const validation = validateFieldsComponent(parsedComponent);

    if (!validation.valid) {
      setMessage(
        `CAMPO INVALIDO: ${validation.missingFields}. O QRCode deste COMPONENTE está fora do padrão e modelo definido, gerar um novo QRCode.`,
      );

      return null;
    }

    return parsedComponent;
  };

  const checkIfItContainsProductType = useCallback(
    (codigo) => {
      return productsTypes.some((t) => codigo.includes(t));
    },
    [productsTypes],
  );

  async function extractQRCodeData() {
    const readingType = qrCodeReadingType[0];

    const fnReadingType = {
      spool: async () => {
        const parsed = await parseQrSpoolToJson();

        if (!parsed) return null;

        const isEqualCode = await checkIfCodeExists(parsed?.codigo);

        if (
          (!spool && !result) ||
          (spool !== null && currentSpool !== null) ||
          !isEqualCode
        ) {
          return null;
        }

        if (
          checkCodeExists &&
          PROCESS_FLOW?.route?.[currentProcess]?.acronym !==
            isEqualCode?.process_acronym
        ) {
          setMessage(
            `O código escaneado encontra-se no processo de ${String(PROCESS_FLOW?.name?.[isEqualCode?.process_acronym]).toUpperCase()}. 
        Leia um QRCode de ${PROCESS_FLOW?.name?.[PROCESS_FLOW?.route?.[currentProcess]?.acronym]}`,
          );
          setSpool(null);

          return null;
        }

        if (!currentSpool && checkCodeExists) {
          setCurrentSpool(isEqualCode);
          setSpool(isEqualCode);
        } else if (currentSpool && !checkCodeExists && isEqualCode) {
          setSpool(isEqualCode);
        } else {
          setCurrentSpool(parsed);
          setSpool(parsed);
        }

        if (qrCodeReadingType.length > 1) {
          setQrCodeReadingType([QRCODE_TYPES.component]);
        }

        return `Spool: ${parsed.codigo} - ${parsed.descricao}`;
      },
      component: async () => {
        const parsed = await parseQrTextToJson(result);

        if (!parsed) return null;

        const objectItem = {
          codigo: parsed?.COD_PRODUTO,
          fornecedor: parsed?.COD_FORNEC,
          fluxo: parsed?.CORRIDA,
          descricao: parsed?.DESC,
          quantidade: 1,
        };

        if (checkIfItContainsProductType(parsed.COD_PRODUTO)) {
          processingRef.current = false;
          setPendingItem(objectItem);

          return null;
        }

        setItens((prev) => [...prev, objectItem]);

        return `Componente: ${objectItem.codigo} - ${objectItem.descricao}`;
      },
    };

    const ex = await fnReadingType[readingType];

    return ex();
  }

  const handleQrDecoded = useCallback(
    async () => {
      if (!result || openAlertRef.current || processingRef.current) return;

      setScannerLocked(true);
      processingRef.current = true;
      setResult(null);

      let resultExtract = null;

      try {
        resultExtract = await extractQRCodeData();
      } catch (error) {
        console.error("[QR-CODE] Erro ao processar leitura do QRCode:", error);

        setTitle("Informação");
        setType("info");
        setActionClose(() => closeAlertQRCodeBase);
        setMessage(
          "Ocorreu uma falha ao processar o QRCode lido. Tente novamente.",
        );
        setOpenAlert(true);

        audioRef.current = new Audio(beepError);

        audioRef.current.currentTime = 0;
        audioRef.current.play().catch((audioError) => {
          console.error("Erro ao reproduzir áudio:", audioError);
        });

        return;
      }

      const isOpenQRCodeBase = !pendingItem ? true : false;

      if (isOpenQRCodeBase) {
        setTitle("Informação");
        setType("info");
        setActionClose(() => closeAlertQRCodeBase);
        setOpenAlert(true);
      }

      // if (!resultExtract) return;
      if (!resultExtract) {
        audioRef.current = new Audio(beepError);

        audioRef.current.currentTime = 0;
        audioRef.current.play().catch((error) => {
          console.error("Erro ao reproduzir áudio:", error);
        });
        return;
      }

      audioRef.current = new Audio(beepCapture);
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((error) => {
        console.error("Erro ao reproduzir áudio:", error);
      });

      setMessage(resultExtract);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [result, pendingItem, checkIfCodeExists],
  );

  function closeAlertQRCodeBase() {
    processingRef.current = false;
    setScannerLocked(false);
    setResult(null);
  }

  useEffect(() => {
    if (!result) return;
    handleQrDecoded();
  }, [result, handleQrDecoded]);

  if (!openQRCode) return null;

  return <QRCode>{children}</QRCode>;
}
