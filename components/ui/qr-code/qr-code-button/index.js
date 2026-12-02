import { XCircleIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Button from "components/ui/button";

export default function QRCodeButton({
  onClose,
  closeLabel = "Fechar",
  closeTitle = "Fechar e cancelar a leitura QRCode",
  closeButtonClassName,
  children,
}) {
  return (
    <section className="w-full max-w-md h-full flex flex-row py-8 gap-4 sm:w-1/2">
      {children}

      <Button
        type="button"
        title={closeTitle}
        onClick={() => onClose?.()}
        className={twMerge(
          `${children ? "w-1/2" : "w-full"} h-16 gap-1 flex flex-row px-3 py-1 truncate 
        text-sm text-center items-center justify-center rounded-md bg-red-600 text-red-100 
        hover:bg-red-800 hover:text-red-100 hover:shadow-red-500`,
          closeButtonClassName,
        )}
      >
        <XCircleIcon className="size-4" />
        {closeLabel}
      </Button>
    </section>
  );
}
