import { useCallback, useEffect, useRef, useState } from "react";
import { CameraOffIcon } from "lucide-react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";

import Button from "components/ui/button";

const CAMERA_ERRORS = {
  insecure:
    "A câmera só funciona em conexão segura (HTTPS) ou em localhost. Acesse o sistema por um endereço seguro.",
  unsupported: "Este navegador não permite acesso à câmera.",
  NotAllowedError:
    "Permissão da câmera não concedida. Permita o acesso à câmera no aviso do navegador ou nas configurações do site e tente novamente.",
  PermissionDeniedError:
    "Permissão da câmera não concedida. Permita o acesso à câmera no aviso do navegador ou nas configurações do site e tente novamente.",
  NotFoundError: "Nenhuma câmera foi encontrada neste dispositivo.",
  NotReadableError:
    "Não foi possível acessar a câmera. Ela pode estar em uso por outro aplicativo.",
  default: "Não foi possível iniciar a câmera. Tente novamente.",
};

function resolveCameraError(error) {
  const text = `${error?.name ?? ""} ${error?.message ?? ""} ${
    typeof error === "string" ? error : ""
  }`;
  const key = Object.keys(CAMERA_ERRORS).find(
    (name) => name !== "default" && text.includes(name),
  );

  if (key) return CAMERA_ERRORS[key];
  if (/permission|denied/i.test(text)) return CAMERA_ERRORS.NotAllowedError;
  return CAMERA_ERRORS.default;
}

function assertCameraSupport() {
  if (typeof navigator === "undefined" || !navigator.mediaDevices) {
    const error = new Error("mediaDevices indisponível");
    error.name = window.isSecureContext === false ? "insecure" : "unsupported";
    throw error;
  }
}

export default function QRCodeCamera({
  isOpen = true,
  paused = false,
  onScan,
  onError,
  regionId = "qr-reader",
  fps = 15,
  aspectRatio = 1,
  facingMode = "environment",
}) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("idle");
  const [cameraError, setCameraError] = useState(null);
  const qrCodeRef = useRef(null);
  const isStartingRef = useRef(false);
  const lastReadRef = useRef(null);
  const scanLockRef = useRef(false);
  const isPausedRef = useRef(false);
  const onScanRef = useRef(onScan);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const stopScanner = useCallback(async () => {
    const instance = qrCodeRef.current;
    if (!instance) return;

    qrCodeRef.current = null;
    setCameraActive(false);
    scanLockRef.current = false;
    lastReadRef.current = null;
    isPausedRef.current = false;

    try {
      await instance.stop();
      await instance.clear();
    } catch (error) {
      console.error("[QR-CODE] Erro ao parar scanner:", {
        error,
        message: error?.message ?? "Erro desconhecido",
      });
      onErrorRef.current?.(error, { phase: "stop" });
    }
  }, []);

  const pauseScanner = useCallback(() => {
    const instance = qrCodeRef.current;
    if (!instance) return;

    try {
      const state = instance.getState?.();

      if (state !== undefined && state !== Html5QrcodeScannerState.SCANNING) {
        return;
      }

      instance.pause(true);
      isPausedRef.current = true;
    } catch (error) {
      console.error("[QR-CODE] Erro ao pausar scanner:", {
        error,
        message: error?.message ?? "Erro desconhecido",
      });
      onErrorRef.current?.(error, { phase: "pause" });
    }
  }, []);

  const resumeScanner = useCallback(() => {
    const instance = qrCodeRef.current;
    if (!instance) return;

    scanLockRef.current = false;
    lastReadRef.current = null;

    try {
      const state = instance.getState?.();
      const isPaused =
        state !== undefined
          ? state === Html5QrcodeScannerState.PAUSED
          : isPausedRef.current;

      if (!isPaused) return;

      instance.resume();
      isPausedRef.current = false;
    } catch (error) {
      console.error("[QR-CODE] Erro ao retomar scanner:", {
        error,
        message: error?.message ?? "Erro desconhecido",
      });
      onErrorRef.current?.(error, { phase: "resume" });
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (qrCodeRef.current || isStartingRef.current) return;

    isStartingRef.current = true;
    setCameraError(null);
    setCameraStatus("requesting");

    try {
      assertCameraSupport();
    } catch (error) {
      isStartingRef.current = false;
      setCameraError(resolveCameraError(error));
      setCameraStatus("error");
      onErrorRef.current?.(error, { phase: "permission" });
      return;
    }

    const html5QrCode = new Html5Qrcode(regionId);
    qrCodeRef.current = html5QrCode;

    try {
      await html5QrCode.start(
        { facingMode },
        {
          fps,
          aspectRatio,
        },
        (decodedText) => {
          if (scanLockRef.current) return;
          if (lastReadRef.current === decodedText) return;

          scanLockRef.current = true;
          lastReadRef.current = decodedText;

          pauseScanner();

          try {
            onScanRef.current?.(decodedText);
          } catch (error) {
            console.error("[QR-CODE] Erro ao processar leitura:", {
              error,
              decodedText,
              message: error?.message ?? "Erro desconhecido",
            });
            onErrorRef.current?.(error, { phase: "scan", decodedText });
          }
        },
      );
      if (qrCodeRef.current === html5QrCode) {
        setCameraActive(true);
        setCameraStatus("active");
      }
    } catch (error) {
      setCameraActive(false);
      console.error("[QR-CODE] Erro ao iniciar scanner:", {
        error,
        nome: error?.name,
        message:
          error?.message ??
          (typeof error === "string" ? error : "Erro desconhecido"),
      });
      if (qrCodeRef.current === html5QrCode) {
        setCameraError(resolveCameraError(error));
        setCameraStatus("error");
      }
      onErrorRef.current?.(error, { phase: "start" });
      qrCodeRef.current = null;
    } finally {
      isStartingRef.current = false;
    }
  }, [aspectRatio, facingMode, fps, pauseScanner, regionId]);

  useEffect(() => {
    if (paused) {
      pauseScanner();
      return;
    }

    resumeScanner();
  }, [paused, pauseScanner, resumeScanner]);

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      setCameraStatus("idle");
      setCameraError(null);
      return;
    }

    startScanner();

    return () => {
      stopScanner();
    };
  }, [isOpen, startScanner, stopScanner]);

  return (
    <div className="bg-white rounded-md p-2 w-full max-w-md aspect-square relative">
      <div data-testid={regionId} id={regionId} className="w-full h-full" />

      <div className="absolute rounded-tl-md top-28 left-24 w-8 h-8 border-t-4 border-l-4 border-blue-500"></div>
      <div className="absolute rounded-tr-md top-28 right-24 w-8 h-8 border-t-4 border-r-4 border-blue-500"></div>
      <div className="absolute rounded-bl-md bottom-28 left-24 w-8 h-8 border-b-4 border-l-4 border-blue-500"></div>
      <div className="absolute rounded-br-md bottom-28 right-24 w-8 h-8 border-b-4 border-r-4 border-blue-500"></div>

      {cameraStatus === "requesting" && (
        <p
          role="status"
          className="absolute inset-2 flex items-center justify-center rounded-md bg-white/80 px-4 text-center text-sm text-stone-700"
        >
          Solicitando acesso à câmera…
        </p>
      )}

      {cameraStatus === "error" && (
        <div
          role="alert"
          className="absolute inset-2 flex flex-col items-center justify-center gap-3 rounded-md bg-white px-4 text-center"
        >
          <CameraOffIcon className="size-8 text-red-500" aria-hidden="true" />
          <p className="text-sm text-stone-700">{cameraError}</p>
          <Button
            type="button"
            className="w-auto min-h-10 px-4 text-sm"
            onClick={startScanner}
          >
            Tentar novamente
          </Button>
        </div>
      )}

      {cameraActive && cameraStatus === "active" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 overflow-hidden rounded-md"
        >
          <div className="absolute left-0 top-0 h-0.5 w-full bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_10px_2px_rgba(59,130,246,0.7)] animate-scan motion-reduce:animate-none motion-reduce:top-1/2" />
        </div>
      )}
    </div>
  );
}
