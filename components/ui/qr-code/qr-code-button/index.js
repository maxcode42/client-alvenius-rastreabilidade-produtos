import { ModalFooterCloseButton } from "components/ui/modal/modal-shell";

export default function QRCodeButton({
  onClose,
  closeLabel = "Fechar",
  closeTitle = "Fechar e cancelar a leitura QRCode",
  closeButtonClassName,
  children,
}) {
  return (
    <section className="flex w-full flex-row gap-4">
      {children}

      <ModalFooterCloseButton
        onClose={onClose}
        label={closeLabel}
        title={closeTitle}
        className={`${children ? "w-1/2" : "w-full"} ${closeButtonClassName ?? ""}`}
      />
    </section>
  );
}
