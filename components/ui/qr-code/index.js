import { useActiveProject } from "hooks/use-project";
import ModalShell from "components/ui/modal/modal-shell";
import QRCodeBody from "./qr-code-body";
import QRCodeHeader from "./qr-code-header";
import QRCodeFooter from "./qr-code-footer";
import QRCodeCamera from "./qr-code-camera";
import QRCodeButton from "./qr-code-button";

export default function QRCode({
  isOpen = true,
  paused = false,
  onScan,
  onError,
  onClose,
  title = "Leitor de QRCode",
  lastResult = null,
  showFooter = true,
  actions = null,
  closeButtonClassName,
  project = null,
  children,
}) {
  const activeProject = useActiveProject();
  const currentProject = project ?? activeProject;

  return (
    <ModalShell
      title={title}
      onClose={onClose}
      closeLabel="Fechar"
      tone="dark"
      bodyClassName="flex flex-col items-center gap-3 py-3"
      footerClassName="pt-3"
      footer={
        <QRCodeButton
          onClose={onClose}
          closeButtonClassName={closeButtonClassName}
        >
          {actions}
        </QRCodeButton>
      }
    >
      <QRCodeHeader project={currentProject}>
        <QRCodeCamera
          isOpen={isOpen}
          paused={paused}
          onScan={onScan}
          onError={onError}
        />
      </QRCodeHeader>
      <QRCodeBody>{children}</QRCodeBody>
      {showFooter && <QRCodeFooter lastResult={lastResult} />}
    </ModalShell>
  );
}
