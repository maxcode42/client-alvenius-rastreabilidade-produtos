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
  const clearOff = clearDisabled;
  const saveOff = saveDisabled || loading;
  const dim = (off) => (off ? "opacity-30" : "");

  return (
    <section className="sticky bottom-0 z-20 mt-auto w-full min-h-16 flex gap-2 flex-row py-2 max-lg:bg-stone-100">
      <QRCodeTriggerButton onClick={onReadQRCode} />

      <Button
        onClick={onClear}
        disabled={clearDisabled}
        className={
          "min-h-16 flex-col gap-1.5 px-1 text-sm sm:flex-row sm:gap-2 sm:text-base bg-red-600 text-white hover:bg-red-700 disabled:text-stone-400"
        }
      >
        <Trash2Icon className={`size-6 ${dim(clearOff)}`} aria-hidden="true" />
        <span className={`truncate ${dim(clearOff)}`}> Limpar</span>
      </Button>

      <Button
        disabled={saveDisabled || loading}
        onClick={onSave}
        className={
          "min-h-16 flex-col gap-1.5 px-1 text-sm sm:flex-row sm:gap-2 sm:text-base bg-green-700 text-white hover:bg-green-800 disabled:text-stone-400"
        }
      >
        {loading ? (
          <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <span className="flex flex-col sm:flex-row gap-1.5 sm:gap-2 justify-center items-center">
            <SaveIcon className={`size-6 ${dim(saveOff)}`} aria-hidden="true" />
            <span className={`truncate ${dim(saveOff)}`}>Gravar</span>
          </span>
        )}
      </Button>
    </section>
  );
}
