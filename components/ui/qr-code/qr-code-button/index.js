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
    <section className="sticky bottom-0 z-10 mt-auto w-full max-w-md flex flex-row bg-black py-3 gap-4 sm:w-1/2">
      {children}

      <Button
        type="button"
        title={closeTitle}
        onClick={() => onClose?.()}
        className={twMerge(
          `${children ? "w-1/2" : "w-full"} min-h-16 gap-2 flex flex-row px-3 truncate 
        text-base text-center items-center justify-center rounded-sm border-stone-300 bg-white text-stone-900 
        hover:bg-stone-100 hover:text-stone-900`,
          closeButtonClassName,
        )}
      >
        <XCircleIcon className="size-5" aria-hidden="true" />
        {closeLabel}
      </Button>
    </section>
  );
}
