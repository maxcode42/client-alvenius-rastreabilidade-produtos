import { QrCodeIcon } from "lucide-react";

import { twMerge } from "tailwind-merge";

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
      className={twMerge(
        "disabled:bg-stone-200 disabled:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
        className,
      )}
      disabled={disabled}
    >
      <QrCodeIcon className={iconClassName} aria-hidden="true" />
      <span className={labelClassName}>{label}</span>
    </Button>
  );
}
