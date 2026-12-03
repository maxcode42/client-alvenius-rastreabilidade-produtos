import QRCode from "components/ui/qr-code";

export default function QRCodeBase({
  isOpen = false,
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
  if (!isOpen) return null;

  return (
    <QRCode
      isOpen={isOpen}
      paused={paused}
      onScan={onScan}
      onError={onError}
      onClose={onClose}
      title={title}
      lastResult={lastResult}
      showFooter={showFooter}
      actions={actions}
      closeButtonClassName={closeButtonClassName}
      project={project}
    >
      {children}
    </QRCode>
  );
}
