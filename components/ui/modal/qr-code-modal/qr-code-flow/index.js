import { twMerge } from "tailwind-merge";

import QRCodeBase from "../qr-code-base";
import Separator from "components/ui/separator";
import TextSpool from "components/ui/text-spool";
import ButtonFlow from "components/ui/button-flow";
import QRCodeFormQuestion from "components/ui/qr-code/qr-code-form-question";

import { PROCESS_STATUS } from "types/process-status";
import { PROCESS_FLOW } from "types/process-flow";
import { QRCODE_TYPES } from "types/qr-code-reading";
import { useQRCode } from "hooks/qr-code-context";
import { useQRCodeScanner } from "hooks/use-qr-code-scanner";

import { styleColorStatus } from "types/styles-color-status";

export default function QRCodeFlow() {
  const {
    currentSpool,
    spool,
    setNewStatus,
    setScannerLocked,
    setOpenQRCode,
    qrCodeReadingType,
  } = useQRCode();
  const { isOpen, isPaused, lastResult, handleScan, handleClose } =
    useQRCodeScanner();

  async function executeFlowAction(e, item, status) {
    setScannerLocked(true);
    setNewStatus(status);
    setOpenQRCode(false);
  }

  const hasFlowButtons = Boolean(
    currentSpool && qrCodeReadingType.includes(QRCODE_TYPES.spool),
  );

  const flowActions = (
    <ButtonFlow
      item={currentSpool}
      action={executeFlowAction}
      displayButtonsOnCard={false}
      statusAcronym={currentSpool?.status_acronym}
    />
  );

  return (
    <QRCodeBase
      isOpen={isOpen}
      paused={isPaused}
      onScan={handleScan}
      onClose={handleClose}
      lastResult={lastResult}
      actions={flowActions}
      closeButtonClassName={hasFlowButtons ? "w-1/2" : "w-full"}
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-row justify-center item-center">
          <p className="z-50 capitalize text-center min-w-20 text-xs sm:text-sm md:text-base text-stone-800">
            <span
              className={twMerge(
                `p-1 text-xs rounded-full flex flex-row justify-center items-center border-r`,
                styleColorStatus(currentSpool?.status_acronym),
              )}
            >
              <small>{currentSpool?.status}</small>
            </span>
          </p>
        </div>

        <h2 className="text-sm font-semibold text-center">
          Ler o QRCode do Spool.
        </h2>
        <p className="text-sm font-semibold text-center">
          <strong className="text-md font-bold uppercase">
            {
              PROCESS_FLOW.text_next_allowed[
                currentSpool?.status_acronym || "default"
              ]
            }
          </strong>{" "}
          processo produto.
        </p>
      </div>

      <Separator />

      {spool && (
        <div className="flex flex-col py-5">
          <TextSpool spool={spool} />

          {String(currentSpool?.status_acronym).toUpperCase() ===
            PROCESS_STATUS.acronym.finalizado && <QRCodeFormQuestion />}
        </div>
      )}
    </QRCodeBase>
  );
}
