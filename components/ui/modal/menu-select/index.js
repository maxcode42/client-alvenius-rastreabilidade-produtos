import ModalShell, {
  ModalFooterCloseButton,
} from "components/ui/modal/modal-shell";

export default function MenuSelect({ children, title, message, actionClose }) {
  return (
    <ModalShell
      title={title}
      onClose={actionClose}
      closeLabel="Fechar"
      panelClassName="h-auto"
      bodyClassName="flex flex-col items-center justify-center gap-3 py-3"
      footerClassName="pt-3"
      footer={<ModalFooterCloseButton onClose={actionClose} />}
    >
      {message ? <p className="text-lg">{message}</p> : null}
      {children}
    </ModalShell>
  );
}
