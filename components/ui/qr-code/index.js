import ProjectBanner from "components/ui/project/project-banner";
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
  return (
    <QRCodePanel>
      <QRCodeHeader title={title}>
        <QRCodeCamera
          isOpen={isOpen}
          paused={paused}
          onScan={onScan}
          onError={onError}
        />
      </QRCodeHeader>
      {project?.id && (
        <div className="mt-4 w-full max-w-md">
          <ProjectBanner project={project} />
        </div>
      )}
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
