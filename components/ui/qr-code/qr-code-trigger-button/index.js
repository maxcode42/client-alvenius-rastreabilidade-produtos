import { QrCodeIcon } from "lucide-react";

import Button from "components/ui/button";

export default function QRCodeTriggerButton({
  onClick,
  title,
  label = "Ler QRCode",
  labelClassName = "text-xs sm:text-base truncate",
  iconClassName = "size-6 sm:size-8",
  className,
  disabled,
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      title={title}
      className={className}
      disabled={disabled}
    >
      <QrCodeIcon className={iconClassName} />
      <span className={labelClassName}>{label}</span>
    </Button>
  );
}
