import { useEffect, useId, useRef } from "react";
import { XCircleIcon, XIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Button from "components/ui/button";
import { Z_LAYERS } from "types/z-layers";
import { useModalRegistration } from "hooks/use-modal-open";

const TONES = {
  light: {
    panel: "border-stone-200 bg-white",
    title: "border-b-2 border-stone-300/50 text-stone-900 md:text-xl",
    close: "text-stone-500 hover:text-stone-700",
    footer: "border-stone-200",
  },
  dark: {
    panel: "border-neutral-700 bg-neutral-800",
    title: "border-b-2 border-stone-300/50 text-white",
    close: "text-stone-200 hover:text-white",
    footer: "border-stone-300/50",
  },
};

export function ModalCloseButton({
  onClose,
  label = "Fechar janela",
  className,
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => onClose?.()}
      className={twMerge(
        "absolute right-1 top-1 flex size-11 items-center justify-center text-stone-500 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
        className,
      )}
    >
      <XIcon className="size-5" aria-hidden="true" />
    </button>
  );
}

export function ModalFooterCloseButton({
  onClose,
  label = "Fechar",
  title,
  className,
}) {
  return (
    <Button
      type="button"
      title={title}
      onClick={() => onClose?.()}
      className={twMerge("gap-2 text-sm md:text-base", className)}
    >
      <XCircleIcon className="size-5" aria-hidden="true" />
      {label}
    </Button>
  );
}

export default function ModalShell({
  title,
  onClose,
  closeLabel,
  tone = "light",
  footer,
  toolbar,
  toolbarClassName,
  footerClassName,
  overlayClassName,
  panelClassName,
  bodyClassName,
  children,
}) {
  const colors = TONES[tone] ?? TONES.light;
  const titleId = useId();
  const dialogRef = useRef(null);

  useModalRegistration();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose?.();
    }
  }

  return (
    <div
      className={twMerge(
        `fixed inset-0 ${Z_LAYERS.modal} flex h-dvh w-full items-center justify-center bg-stone-900/60 p-4`,
        overlayClassName,
      )}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={twMerge(
          "relative flex h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col rounded-sm border p-4 shadow-xl focus:outline-none",
          colors.panel,
          panelClassName,
        )}
      >
        <ModalCloseButton
          onClose={onClose}
          label={closeLabel}
          className={colors.close}
        />

        <h3
          id={titleId}
          className={twMerge(
            "shrink-0 px-8 pb-2 text-center text-lg font-semibold",
            colors.title,
          )}
        >
          {title}
        </h3>

        {toolbar ? (
          <div className={twMerge("shrink-0 px-1", toolbarClassName)}>
            {toolbar}
          </div>
        ) : null}

        <section
          className={twMerge(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 py-2",
            bodyClassName,
          )}
        >
          {children}
        </section>

        {footer ? (
          <div
            className={twMerge(
              "w-full shrink-0 border-t pt-4 pb-[env(safe-area-inset-bottom)]",
              colors.footer,
              footerClassName,
            )}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
