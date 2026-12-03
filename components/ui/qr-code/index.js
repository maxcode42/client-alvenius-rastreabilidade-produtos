import { useActiveProject } from "hooks/use-project";
import QRCodeBody from "./qr-code-body";
import QRCodePanel from "./qr-code-panel";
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
    <QRCodePanel>
      <QRCodeHeader title={title} project={currentProject}>
        <QRCodeCamera
          isOpen={isOpen}
          paused={paused}
          onScan={onScan}
          onError={onError}
        />
      </QRCodeHeader>
      <QRCodeBody>{children}</QRCodeBody>
      {showFooter && <QRCodeFooter lastResult={lastResult} />}

      <QRCodeButton
        onClose={onClose}
        closeButtonClassName={closeButtonClassName}
      >
        {actions}
      </QRCodeButton>
    </QRCodePanel>
  );
}
