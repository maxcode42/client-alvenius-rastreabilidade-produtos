import { twMerge } from "tailwind-merge";

export const CARD_BASE_CLASS =
  "transition border-2 border-stone-200 shadow-stone-200 shadow-lg rounded-lg px-2 py-2 overflow-hidden hover:shadow-blue-600/50 hover:shadow-md hover:bg-stone-50";

export default function CardBase({ className, children, ...props }) {
  return (
    <li {...props} className={twMerge(CARD_BASE_CLASS, className)}>
      {children}
    </li>
  );
}
