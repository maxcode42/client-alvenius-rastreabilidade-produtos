import { SaveIcon, Trash2Icon } from "lucide-react";

import Button from "components/ui/button";
import QRCodeTriggerButton from "components/ui/qr-code/qr-code-trigger-button";

export default function ProcessActionBar({
  onReadQRCode,
  onClear,
  onSave,
  clearDisabled = false,
  saveDisabled = false,
  loading = false,
}) {
  return (
    <section className="sticky bottom-0 z-20 mt-auto w-full min-h-16 flex gap-2 flex-row bg-white py-2">
      <QRCodeTriggerButton onClick={onReadQRCode} />

      <Button
        onClick={onClear}
        disabled={clearDisabled}
        className={
          "flex-col gap-1 px-1 sm:flex-row sm:gap-2 bg-red-500 text-red-100 hover:bg-red-700 hover:text-stone-100 hover:shadow-red-600 disabled:bg-stone-200 disabled:text-stone-500 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        }
      >
        <Trash2Icon className="size-5 sm:size-8" aria-hidden="true" />
        <span className="text-xs sm:text-base truncate"> Limpar</span>
      </Button>

      <Button
        disabled={saveDisabled || loading}
        onClick={onSave}
        className={
          "flex-col gap-1 px-1 sm:flex-row sm:gap-2 bg-green-500 text-green-100 hover:bg-green-700 hover:text-stone-100 hover:shadow-green-600 disabled:bg-stone-200 disabled:text-stone-500 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        }
      >
        {loading ? (
          <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <span className="flex flex-col sm:flex-row gap-1 sm:gap-2 justify-center items-center">
            <SaveIcon className="size-5 sm:size-8" aria-hidden="true" />
            <span className="text-xs sm:text-base truncate">Gravar</span>
          </span>
        )}
      </Button>
    </section>
  );
}
