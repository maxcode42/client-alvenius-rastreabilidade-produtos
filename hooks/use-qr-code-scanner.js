import { useCallback, useEffect, useMemo, useRef } from "react";

import {
  formatObjectComponent,
  formatObjectSpool,
} from "util/formatters/parseQRCode";
import { validateFieldsComponent } from "util/validate";
import { formatCodeDefault } from "util/formatters/code";

import { useQRCode } from "hooks/qr-code-context";
import { useAlert } from "hooks/alert-context";

import { PRODUCTS_TYPES } from "types/acronyms-tubes";
import { QRCODE_TYPES } from "types/qr-code-reading";
import { PROCESS_FLOW } from "types/process-flow";

import beepCapture from "assets/audio/beep_03.wav";
import beepError from "assets/audio/beep_error_03.wav";

export function useQRCodeScanner({
  onExtract,
  onAlertClose,
  enableProductTypePrompt = true,
  stopOnAlertClose = false,
} = {}) {
  const {
    setQrCodeReadingType,
    qrCodeReadingType,
    setScannerLocked,
    setOpenQRCode,
    scannerLocked,
    checkCodeExists,
    setCurrentSpool,
    currentProcess,
    setPendingItem,
    currentSpool,
    openQRCode,
    setSpool,
    setItens,
    result,
    setResult,
    onClose,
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
  const prevOpenAlertRef = useRef(openAlert);
  const audioRef = useRef(null);

  useEffect(() => {
    openAlertRef.current = openAlert;

    if (prevOpenAlertRef.current && !openAlert) {
      processingRef.current = false;
      if (stopOnAlertClose) {
        setScannerLocked(true);
        setOpenQRCode(false);
      } else {
        setScannerLocked(false);
      }
    }

    prevOpenAlertRef.current = openAlert;
  }, [openAlert, setScannerLocked, setOpenQRCode, stopOnAlertClose]);

  const playAudio = useCallback((src) => {
    audioRef.current = new Audio(src);
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch((error) => {
      console.error("Erro ao reproduzir áudio:", error);
    });
  }, []);

  const closeAlertQRCodeBase = useCallback(() => {
    processingRef.current = false;
    if (stopOnAlertClose) {
      setScannerLocked(true);
      setOpenQRCode(false);
    } else {
      setScannerLocked(false);
    }
    onAlertClose?.();
  }, [onAlertClose, setScannerLocked, setOpenQRCode, stopOnAlertClose]);

  const checkIfCodeExists = useCallback(
    async (code) => {
      if (!checkCodeExists && qrCodeReadingType.length > 1) return true;

      const normalizedCode = code.slice(0, 15);
      let results = null;

      if (checkCodeExists && normalizedCode) {
        const response = await action({ code: normalizedCode });
        results = response?.codigo === normalizedCode ? response : null;
      } else {
        results = currentSpool?.codigo === normalizedCode ? currentSpool : null;
      }

      if (!results) {
        if (checkCodeExists) {
          setMessage(
            "O código escaneado sem cadastrado ou não foi encontrado no sistema",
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

  const checkIfItContainsProductType = useCallback(
    (codigo) => {
      return productsTypes.some((t) => codigo.includes(t));
    },
    [productsTypes],
  );

  const extractQRCodeData = useCallback(
    async (decodedText) => {
      const readingType = qrCodeReadingType[0];

      if (readingType === QRCODE_TYPES.spool) {
        const parsed = formatObjectSpool(decodedText);

        if (!parsed) {
          setMessage(
            "Ler um QRCode de SPOOL! Este QRCODE está danificado ou é inválido!",
          );
          setSpool(null);
          if (checkCodeExists) setCurrentSpool(null);
          return { text: null, hasPendingItem: false };
        }

        const isEqualCode = await checkIfCodeExists(parsed?.codigo);

        if (
          (!spool && !decodedText) ||
          (spool !== null && currentSpool !== null) ||
          !isEqualCode
        ) {
          return { text: null, hasPendingItem: false };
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
          return { text: null, hasPendingItem: false };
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

        return {
          text: `Spool: ${parsed.codigo} - ${parsed.descricao}`,
          hasPendingItem: false,
        };
      }

      if (readingType === QRCODE_TYPES.component) {
        const parsed = formatObjectComponent(decodedText);

        if (!parsed.COD_PRODUTO) {
          setMessage(
            "Ler um QRCode de COMPONENTE! Este QRCODE está danificado ou é inválido!",
          );
          return { text: null, hasPendingItem: false };
        }

        const validation = validateFieldsComponent(parsed);

        if (!validation.valid) {
          setMessage(
            `CAMPO INVALIDO: ${validation.missingFields}. O QRCode deste COMPONENTE está fora do padrão e modelo definido, gerar um novo QRCode.`,
          );
          return { text: null, hasPendingItem: false };
        }

        const objectItem = {
          codigo: parsed?.COD_PRODUTO,
          fornecedor: parsed?.COD_FORNEC,
          fluxo: parsed?.CORRIDA,
          descricao: parsed?.DESC,
          quantidade: 1,
        };

        if (
          enableProductTypePrompt &&
          checkIfItContainsProductType(parsed.COD_PRODUTO)
        ) {
          processingRef.current = false;
          setPendingItem(objectItem);
          return { text: null, hasPendingItem: true };
        }

        setItens((prev) => [...prev, objectItem]);

        return {
          text: `Componente: ${objectItem.codigo} - ${objectItem.descricao}`,
          hasPendingItem: false,
        };
      }

      return { text: null, hasPendingItem: false };
    },
    [
      checkCodeExists,
      checkIfCodeExists,
      checkIfItContainsProductType,
      currentProcess,
      currentSpool,
      enableProductTypePrompt,
      qrCodeReadingType,
      setCurrentSpool,
      setItens,
      setMessage,
      setPendingItem,
      setQrCodeReadingType,
      setSpool,
      spool,
    ],
  );

  const handleScan = useCallback(
    async (decodedText) => {
      if (!decodedText || openAlertRef.current || processingRef.current) return;

      setScannerLocked(true);
      processingRef.current = true;
      setResult(decodedText);

      let extraction = { text: null, hasPendingItem: false };

      try {
        extraction = onExtract
          ? await onExtract(decodedText)
          : await extractQRCodeData(decodedText);
      } catch (error) {
        console.error("[QR-CODE] Erro ao processar leitura do QRCode:", error);

        setTitle("Informação");
        setType("info");
        setActionClose(() => closeAlertQRCodeBase);
        setMessage(
          "Ocorreu uma falha ao processar o QRCode lido. Tente novamente.",
        );
        setOpenAlert(true);
        playAudio(beepError);
        return;
      }

      if (!extraction.hasPendingItem) {
        setTitle(extraction.title ?? "Informação");
        setType(extraction.type ?? "info");
        setActionClose(() => closeAlertQRCodeBase);
        setOpenAlert(true);
      }

      if (!extraction.text) {
        if (extraction.errorMessage) {
          setMessage(extraction.errorMessage);
        }
        if (extraction.hasPendingItem) {
          playAudio(beepCapture);
        } else {
          playAudio(beepError);
        }
        return;
      }

      playAudio(beepCapture);
      setMessage(extraction.text);
    },
    [
      closeAlertQRCodeBase,
      extractQRCodeData,
      onExtract,
      playAudio,
      setActionClose,
      setMessage,
      setOpenAlert,
      setResult,
      setScannerLocked,
      setTitle,
      setType,
    ],
  );

  const handleClose = useCallback(() => {
    processingRef.current = false;
    setScannerLocked(true);
    onClose?.();
  }, [onClose, setScannerLocked]);

  return {
    isOpen: openQRCode,
    isPaused: scannerLocked || openAlert,
    lastResult: result,
    handleScan,
    handleClose,
  };
}
