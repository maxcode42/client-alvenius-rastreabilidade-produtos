import { twMerge } from "tailwind-merge";

import { styleColorStatus } from "types/styles-color-status";

const VARIANTS = {
  tag: "rounded-full border border-blue-200 bg-blue-100 px-2 text-xs leading-5 font-semibold text-blue-900",
  solid:
    "rounded-sm bg-blue-700 px-2.5 py-0.5 text-xs font-semibold text-white",
};

export default function Badge({
  variant = "tag",
  status,
  icon: Icon,
  iconClassName = "size-3",
  className,
  children,
  ...props
}) {
  const style = status
    ? `rounded-full px-2 text-xs leading-5 font-semibold ${styleColorStatus(status)}`
    : VARIANTS[variant];

  return (
    <span
      {...props}
      className={twMerge("inline-flex items-center gap-1", style, className)}
    >
      {Icon ? (
        <Icon
          className={twMerge("shrink-0", iconClassName)}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}
