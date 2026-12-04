import { CheckIcon, TriangleAlertIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Badge from "components/ui/badge";

// Estados: empty | loading | filled | success | error
export const INFO_CARD_STATE = {
  empty: {
    box: "border-dashed border-stone-300 border-l-blue-600 bg-stone-200/50",
    chip: "border-dashed border-stone-300 bg-stone-100 text-stone-600",
    label: "Aguardando",
  },
  loading: {
    box: "border-stone-200 border-l-blue-600 bg-white",
    chip: "border-stone-300 bg-stone-100 text-stone-600",
    label: "Lendo…",
  },
  filled: {
    box: "border-stone-200 border-l-blue-600 bg-white",
    chip: "border-blue-200 bg-blue-100 text-blue-900",
    label: "Lido",
  },
  success: {
    box: "border-stone-200 border-l-emerald-600 bg-emerald-50",
    chip: "border-emerald-200 bg-emerald-50 text-emerald-900",
    label: "Lido agora",
  },
  error: {
    box: "border-red-200 border-l-red-600 bg-red-50",
    chip: "border-red-200 bg-white text-red-900",
    label: "Inválido",
  },
};

export default function InfoCard({
  title,
  status = "empty",
  flash = false,
  filledLabel,
  className,
  children,
  ...props
}) {
  const style = INFO_CARD_STATE[status];
  const ChipIcon =
    status === "success"
      ? CheckIcon
      : status === "error"
        ? TriangleAlertIcon
        : null;
  const badgeLabel =
    status === "filled" && filledLabel ? filledLabel : style.label;

  return (
    <section
      {...props}
      aria-busy={status === "loading" ? "true" : undefined}
      role={status === "error" ? "alert" : "status"}
      aria-live={status === "error" ? undefined : "polite"}
      className={twMerge(
        "relative h-28 md:h-[120px] w-full shrink-0 flex items-center px-2 py-1.5 min-[480px]:p-3 md:p-4 rounded-lg border border-l-4 shadow-sm overflow-hidden",
        title && "flex-col items-stretch gap-1.5",
        "transition-colors duration-[2200ms] motion-reduce:transition-none",
        style.box,
        status === "success" && flash && "bg-emerald-200 duration-0",
        className,
      )}
    >
      {title ? (
        <div className="flex w-full items-center justify-between gap-2">
          <p className="m-0 truncate text-sm min-[480px]:text-base font-bold text-stone-900">
            {title}
          </p>
          <Badge
            icon={ChipIcon}
            iconClassName="size-3"
            className={twMerge(
              "shrink-0 whitespace-nowrap leading-4 min-[480px]:leading-5",
              style.chip,
            )}
          >
            {badgeLabel}
          </Badge>
        </div>
      ) : (
        <Badge
          icon={ChipIcon}
          iconClassName="size-3"
          className={twMerge(
            "absolute right-2 top-1.5 whitespace-nowrap leading-4 min-[480px]:right-3 min-[480px]:top-2 min-[480px]:leading-5 md:right-4 md:top-3",
            style.chip,
          )}
        >
          {badgeLabel}
        </Badge>
      )}

      {children}
    </section>
  );
}
