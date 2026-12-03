import { twMerge } from "tailwind-merge";

export default function Button({ children, ...props }) {
  return (
    <button
      {...props}
      className={twMerge(
        `w-full min-h-12 px-4 py-2 rounded-sm border-2 border-transparent text-base font-semibold
        text-center flex flex-row gap-2 justify-center items-center transition-colors
        bg-blue-700 text-white hover:bg-blue-800
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2
        disabled:bg-stone-200 disabled:text-stone-500 disabled:shadow-none disabled:cursor-not-allowed
        `,
        props.className,
      )}
      type={props.type}
    >
      {children}
    </button>
  );
}
