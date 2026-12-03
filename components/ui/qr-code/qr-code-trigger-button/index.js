import { QrCodeIcon } from "lucide-react";

import { twMerge } from "tailwind-merge";

import Button from "components/ui/button";

export default function QRCodeTriggerButton({
  onClick,
  title,
  label = "Ler QRCode",
  labelClassName = "truncate",
  iconClassName = "size-6",
  className,
  disabled,
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      title={title}
      className={twMerge(
        "min-h-16 flex-col gap-1.5 px-1 text-sm sm:flex-row sm:gap-2 sm:text-base",
        className,
      )}
      disabled={disabled}
    >
      <QrCodeIcon className={iconClassName} aria-hidden="true" />
      <span className={labelClassName}>{label}</span>
    </Button>
  );
}
