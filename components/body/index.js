import { twMerge } from "tailwind-merge";

export default function Body({ children, title, fit = false, ...props }) {
  const titleDefault = !title ? "Rastreio de produtos" : title;

  return (
    <main
      className={`flex flex-col w-full lg:mt-36 ${fit ? "flex-1 min-h-0 pt-2 pb-0" : "h-full py-2"}`}
    >
      <div
        className={`flex flex-col gap-4 w-full justify-between items-center relative ${fit ? "flex-1 min-h-0 pb-4 lg:pt-[3.125rem] lg:pb-6" : "h-full"}`}
      >
        <h2
          className={twMerge(
            `relative lg:fixed lg:top-[9.5rem] z-[55] lg:z-30 shrink-0 shadow-blue-600/50 shadow-md font-semibold py-4 px-8 mt-[-38px]
            rounded-lg bg-stone-50 min-h-14 lg:min-h-16 min-w-56 lg:min-w-72 text-center
            ${title ? "capitalize text-xl" : "text-lg sm:text-2xl"}`,
            props.className,
          )}
        >
          {titleDefault}
        </h2>
        {children}
      </div>
    </main>
  );
}
