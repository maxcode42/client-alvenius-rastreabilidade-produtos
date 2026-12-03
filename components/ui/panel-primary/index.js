import { twMerge } from "tailwind-merge";

export default function PanelPrimary({ children, fit = false, ...props }) {
  return (
    <div
      className={
        fit
          ? "w-full flex-1 min-h-72 lg:min-h-0 flex flex-col"
          : "w-full h-full min-h-[40vh] lg:h-1/2 flex flex-col sm:flex-col gap-4 pb-8 lg:min-h-[40vh]"
      }
    >
      <section
        {...props}
        className={twMerge(
          `w-full min-w-full lg:h-70 lg:min-h-64 lg:min-h-96 lg:h-96 lg:max-h-96 border-blue-950/50 border-2 rounded-sm overflow-auto`,
          fit && "flex-1 min-h-0 lg:h-auto lg:min-h-0 lg:max-h-none",
          props.className,
        )}
      >
        {children}
      </section>
    </div>
  );
}
