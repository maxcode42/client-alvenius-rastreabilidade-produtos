import { Z_LAYERS } from "types/z-layers";
import { useModalRegistration } from "hooks/use-modal-open";

export function AlertPanel({ openAlert, compact = false, children }) {
  useModalRegistration(Boolean(openAlert));

  return (
    <div
      className={`
          fixed top-0 ${Z_LAYERS.alert} h-full flex flex-col items-center justify-center
          ${compact ? "bg-stone-900/60" : "bg-blue-950/50"} w-full gap-2 px-4 
          transform transition-all duration-300 ease-in-out 
          ${
            openAlert
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-2 pointer-events-none"
          }
          `}
    >
      <div className="w-full max-w-md bg-stone-100 border-2 border-950/50 rounded-sm flex flex-col justify-center items-center p-4">
        {children}
      </div>
    </div>
  );
}
