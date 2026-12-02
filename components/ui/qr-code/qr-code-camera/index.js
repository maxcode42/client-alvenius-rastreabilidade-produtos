import { useCallback, useEffect, useRef } from "react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";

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
    } catch (error) {
      console.error("[QR-CODE] Erro ao iniciar scanner:", {
        error,
        message: error?.message ?? "Erro desconhecido",
      });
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
      return;
    }

    startScanner();

    return () => {
      stopScanner();
    };
  }, [isOpen, startScanner, stopScanner]);

  return (
    <div className="bg-white rounded-md p-2 py-4 mt-4 w-full max-w-md aspect-square relative">
      <div data-testid={regionId} id={regionId} className="w-full h-full" />

      <div className="absolute rounded-tl-md top-28 left-24 w-8 h-8 border-t-4 border-l-4 border-blue-500"></div>
      <div className="absolute rounded-tr-md top-28 right-24 w-8 h-8 border-t-4 border-r-4 border-blue-500"></div>
      <div className="absolute rounded-bl-md bottom-28 left-24 w-8 h-8 border-b-4 border-l-4 border-blue-500"></div>
      <div className="absolute rounded-br-md bottom-28 right-24 w-8 h-8 border-b-4 border-r-4 border-blue-500"></div>

      <div className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-scan"></div>
    </div>
  );
}
