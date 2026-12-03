import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

// Contador compartilhado de modais abertas (suporta modais empilhadas).
// Marca `document.body[data-modal-open]` enquanto houver ao menos uma.
let openCount = 0;
const listeners = new Set();

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function emit() {
  if (typeof document !== "undefined") {
    if (openCount > 0) document.body.setAttribute("data-modal-open", "");
    else document.body.removeAttribute("data-modal-open");
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// true enquanto houver modal aberta.
export function useModalOpen() {
  return useSyncExternalStore(
    subscribe,
    () => openCount > 0,
    () => false,
  );
}

// Registra a modal como aberta enquanto `active` (padrão: durante o mount).
export function useModalRegistration(active = true) {
  useIsoLayoutEffect(() => {
    if (!active) return undefined;
    openCount += 1;
    emit();

    return () => {
      openCount = Math.max(0, openCount - 1);
      emit();
    };
  }, [active]);
}
