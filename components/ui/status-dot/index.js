import { twMerge } from "tailwind-merge";

import { styleColorStatus } from "types/styles-color-status";

export default function StatusDot({ acronym, colorClass, className }) {
  return (
    <span
      aria-hidden="true"
      className={twMerge(
        "w-2 p-2 text-xs rounded-full flex flex-row justify-center items-center",
        colorClass ?? styleColorStatus(acronym),
        className,
      )}
    />
  );
}
