import { twMerge } from "tailwind-merge";

export const BUTTON_VARIANTS = {
  primary: "bg-blue-700 text-white hover:bg-blue-800",
  secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300",
  "secondary-dark": "bg-gray-600 text-white hover:bg-gray-700",
};

export default function Button({
  children,
  variant = "primary",
  className,
  type,
  ...props
}) {
  const variantClasses = BUTTON_VARIANTS[variant] ?? BUTTON_VARIANTS.primary;

  return (
    <button
      {...props}
      className={twMerge(
        `w-full min-h-12 px-4 py-2 rounded-sm border-2 border-transparent text-base font-semibold
        text-center flex flex-row gap-2 justify-center items-center transition-colors
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2
        disabled:bg-stone-200 disabled:text-stone-500 disabled:shadow-none disabled:cursor-not-allowed`,
        variantClasses,
        className,
      )}
      type={type}
    >
      {children}
    </button>
  );
}
