import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";

import { useModalOpen } from "hooks/use-modal-open";

// Último título exibido (o Body remonta a cada rota): permite animar a saída
// do texto anterior antes da entrada do novo.
let lastTitle = null;
const EXIT_MS = 400;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export default function Body({ children, title, fit = false, ...props }) {
  const titleDefault = !title ? "Rastreio de produtos" : title;
  const modalOpen = useModalOpen();
  const [shown, setShown] = useState(() =>
    !modalOpen &&
    lastTitle &&
    lastTitle !== titleDefault &&
    !prefersReducedMotion()
      ? lastTitle
      : titleDefault,
  );
  // "wait": modal aberta — título pendente (oculto) até a última modal fechar.
  const [phase, setPhase] = useState(() =>
    modalOpen ? "wait" : shown !== titleDefault ? "exit" : "enter",
  );

  useEffect(() => {
    if (modalOpen) {
      if (phase === "enter" && shown !== titleDefault) {
        setShown(titleDefault);
        setPhase("wait");
      }
      return;
    }
    if (phase === "wait") setPhase("enter");
  }, [modalOpen, phase, shown, titleDefault]);

  useEffect(() => {
    lastTitle = shown;
  }, [shown]);

  useEffect(() => {
    if (shown === titleDefault || modalOpen || phase === "wait") return;
    if (prefersReducedMotion()) {
      setShown(titleDefault);
      setPhase("enter");
      return;
    }
    setPhase("exit");
    const timer = setTimeout(() => {
      setShown(titleDefault);
      setPhase("enter");
    }, EXIT_MS);
    return () => clearTimeout(timer);
  }, [titleDefault, shown, modalOpen, phase]);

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
          <span
            key={`${shown}-${phase}`}
            className={
              phase === "exit"
                ? "badge-title-fall"
                : phase === "wait"
                  ? "badge-title-pending"
                  : "badge-title-rise"
            }
          >
            {shown}
          </span>
        </h2>
        {children}
      </div>
    </main>
  );
}
