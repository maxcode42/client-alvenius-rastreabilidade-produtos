export default function PanelDefault({
  children,
  fit = false,
  innerScroll = false,
}) {
  return (
    <div
      className={`flex flex-col w-full px-4 justify-start items-center ${
        fit
          ? "flex-1 min-h-0 lg:flex-none lg:h-[min(100%,52rem)] lg:my-auto"
          : "py-2 -mt-8 lg:mt-16 h-full lg:min-h-[80vh]"
      }`}
    >
      <section
        className={`w-full flex flex-col lg:w-1/2 px-4 py-4 gap-2 justify-start items-start 
      border-blue-950/50 border-2 rounded-sm bg-gradient-to-b from-stone-50 via-stone-50 to-stone-100/95 shadow-[0_14px_30px_-6px_rgba(68,64,60,0.42),0_6px_14px_-4px_rgba(23,37,84,0.22),inset_0_1px_0_0_rgba(255,255,255,0.95)] ${
        fit
          ? `h-full min-h-0 ${innerScroll ? "overflow-hidden" : "overflow-y-auto lg:overflow-hidden"}`
          : "overflow-y-scroll md:overflow-hidden h-full min-h-[70vh] md:h-full"
      }`}
      >
        {children}
      </section>
    </div>
  );
}
