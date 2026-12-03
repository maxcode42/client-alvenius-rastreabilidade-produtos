import Search from "components/ui/search";
import QRCodeTriggerButton from "components/ui/qr-code/qr-code-trigger-button";

export default function HeaderPageButtons({
  searchText,
  setSearchText,
  openModalQRCode,
  children,
}) {
  return (
    <section className="w-full h-16 flex gap-4 flex-row justify-end items-center">
      <Search text={searchText} action={setSearchText} className="mt-0" />

      <div className="w-1/2 md:w-1/4 sm:w-full h-16 flex gap-4 flex-row">
        {children ?? (
          <QRCodeTriggerButton
            onClick={(e) => openModalQRCode(e)}
            title="Ler QRCode para buscar e iniciar, finalizar ou aprovar CQ."
            labelClassName="text-xs sm:text-base"
          />
        )}
      </div>
    </section>
  );
}
