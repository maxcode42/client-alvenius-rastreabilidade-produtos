import { Loader2Icon } from "lucide-react";

export default function Loading() {
  return (
    <div
      className={`
              flex flex-col justify-center items-center h-full w-full min-h-72
              opacity-0
              translate-y-4
              animate-scaleInCenter
              animation-fill-mode:forwards
              //[animation-delay:${120}ms]
      `}
    >
      <Loader2Icon className="-mt-12 size-44 animate-spin text-blue-400/50" />
      <p
        className="w-fit -mt-[11.5vh] lg:-mt-[11vh] sm:-mt-[8vh] text-stone-300 text-xs md:text-sm animate-pulse 
         px-2 py-2 rounded-md flex flex-col justify-center items-center"
      >
        Carregando...
      </p>
    </div>
  );
}

export function LoadingPanel({
  title = "Carregando…",
  text = "Consultando o Protheus.",
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="my-4 w-full rounded-sm border border-dashed border-stone-400 bg-white px-3 py-6 text-center text-stone-600"
    >
      <Loader2Icon
        className="mx-auto mb-2 size-10 animate-spin text-stone-400 motion-reduce:animate-none"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <b className="mb-1 block text-stone-900">{title}</b>
      {text}
    </div>
  );
}
