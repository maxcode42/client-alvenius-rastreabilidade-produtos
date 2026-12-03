import { InfoIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export default function InfoText({
  children,
  aside,
  className,
  textClassName,
}) {
  return (
    <div
      className={twMerge(
        "flex flex-row items-center justify-between gap-2 py-1 px-1",
        className,
      )}
    >
      <div className="flex min-w-0 flex-row items-center gap-2">
        <InfoIcon
          size={16}
          className="shrink-0 text-blue-950/50"
          aria-hidden="true"
        />
        <p className={twMerge("text-xs", textClassName)}>
          <small>{children}</small>
        </p>
      </div>
      {aside}
    </div>
  );
}
