import Link from "next/link";
import { twMerge } from "tailwind-merge";

export default function ButtonPanel({ children, text, ...props }) {
  return (
    <Link
      alt={text}
      {...props}
      className={twMerge(
        `flex flex-col w-full min-h-28 p-3 rounded-sm text-lg text-center
        gap-2 justify-center items-center text-stone-900 font-semibold uppercase
        border-blue-950/50 border-2 bg-white
        hover:bg-stone-100 hover:text-stone-900
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600
        transition`,
        props.className,
      )}
    >
      {children}
      <p className="text-xs sm:text-sm normal-case font-normal">{text}</p>
    </Link>
  );
}
