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
    <section className="w-full sm:w-full h-16 flex gap-2 flex-row">
      <QRCodeTriggerButton onClick={onReadQRCode} />

      <Button
        onClick={onClear}
        disabled={clearDisabled}
        className={
          "bg-red-500 text-red-100  hover:bg-red-700 hover:text-stone-100 hover:shadow-red-600 disabled:bg-stone-300 disabled:shadow-none"
        }
      >
        <Trash2Icon className="size-6 sm:size-8" />
        <span className="text-xs sm:text-base truncate"> Limpar</span>
      </Button>

      <Button
        disabled={saveDisabled || loading}
        onClick={onSave}
        className={
          "bg-green-500 text-green-100  hover:bg-green-700 hover:text-stone-100 hover:shadow-green-600 disabled:bg-stone-300 disabled:shadow-none"
        }
      >
        {loading ? (
          <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <span className="flex flex-row gap-2 justify-center items-center">
            <SaveIcon className="size-6 sm:size-8" />
            <span className="text-xs sm:text-base truncate">Gravar</span>
          </span>
        )}
      </Button>
    </section>
  );
}
