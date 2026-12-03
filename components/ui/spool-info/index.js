import { useEffect, useRef, useState } from "react";
import { CheckIcon, HashIcon, TextIcon, TriangleAlertIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Badge from "components/ui/badge";

const SUCCESS_MS = 2400;

// Estados: empty | loading | filled | success | error
const STATE = {
  empty: {
    box: "border-dashed border-stone-300 border-l-blue-600 bg-stone-200/50",
    chip: "border-dashed border-stone-300 bg-stone-100 text-stone-600",
    label: "Aguardando",
  },
  loading: {
    box: "border-stone-200 border-l-blue-600 bg-white",
    chip: "border-stone-300 bg-stone-100 text-stone-600",
    label: "Lendo…",
  },
  filled: {
    box: "border-stone-200 border-l-blue-600 bg-white",
    chip: "border-blue-200 bg-blue-100 text-blue-900",
    label: "Lido",
  },
  success: {
    box: "border-stone-200 border-l-emerald-600 bg-emerald-50",
    chip: "border-emerald-200 bg-emerald-50 text-emerald-900",
    label: "Lido agora",
  },
  error: {
    box: "border-red-200 border-l-red-600 bg-red-50",
    chip: "border-red-200 bg-white text-red-900",
    label: "Inválido",
  },
};

function Field({ icon: Icon, label, reserve = false, children }) {
  return (
    <div className="min-w-0">
      <dt
        className={`flex items-center gap-1 text-[11px] min-[480px]:text-xs leading-4 font-semibold uppercase tracking-wide text-stone-500 ${
          reserve ? "pr-20 min-[480px]:pr-0" : ""
        }`}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {label}
      </dt>
      <dd className="m-0 mt-0.5 min-w-0">{children}</dd>
    </div>
  );
}

function Placeholder() {
  return (
    <span className="text-stone-500 font-normal" aria-label="sem valor">
      —
    </span>
  );
}

export default function SpoolInfo({
  spool,
  loading = false,
  error = "",
  className,
}) {
  const codigo = spool?.codigo ?? "";
  const descricao = spool?.descricao || spool?.description || "";
  const [justRead, setJustRead] = useState(false);
  const [flash, setFlash] = useState(false);
  const previous = useRef(codigo);

  useEffect(() => {
    if (!codigo || codigo === previous.current) {
      previous.current = codigo;
      return undefined;
    }
    previous.current = codigo;
    setJustRead(true);
    setFlash(true);
    const flashTimer = setTimeout(() => setFlash(false), 150);
    const endTimer = setTimeout(() => setJustRead(false), SUCCESS_MS);
    return () => {
      clearTimeout(flashTimer);
      clearTimeout(endTimer);
    };
  }, [codigo]);

  const status = error
    ? "error"
    : loading && !codigo
      ? "loading"
      : codigo
        ? justRead
          ? "success"
          : "filled"
        : "empty";
  const style = STATE[status];
  const ChipIcon =
    status === "success"
      ? CheckIcon
      : status === "error"
        ? TriangleAlertIcon
        : null;

  return (
    <section
      aria-label="Spool"
      aria-busy={status === "loading" ? "true" : undefined}
      role={status === "error" ? "alert" : "status"}
      aria-live={status === "error" ? undefined : "polite"}
      className={twMerge(
        "relative h-28 md:h-[120px] w-full shrink-0 flex items-center px-2 py-1.5 min-[480px]:p-3 md:p-4 rounded-lg border border-l-4 shadow-sm overflow-hidden",
        "transition-colors duration-[2200ms] motion-reduce:transition-none",
        style.box,
        status === "success" && flash && "bg-emerald-200 duration-0",
        className,
      )}
    >
      <Badge
        icon={ChipIcon}
        iconClassName="size-3"
        className={twMerge(
          "absolute right-2 top-1.5 whitespace-nowrap leading-4 min-[480px]:right-3 min-[480px]:top-2 min-[480px]:leading-5 md:right-4 md:top-3",
          style.chip,
        )}
      >
        {style.label}
      </Badge>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        {status === "empty" && (
          <p className="m-0 pt-4 text-sm leading-5 text-stone-600">
            <b className="text-stone-900">Leia o QRCode do spool</b>
          </p>
        )}

        {status === "error" && (
          <div className="pt-4">
            <p className="m-0 text-sm leading-5 font-semibold text-red-900">
              {error}
            </p>
            <p className="m-0 text-sm leading-5 text-stone-600">
              Leia novamente
            </p>
          </div>
        )}

        {status === "loading" && (
          <div className="grid grid-cols-1 gap-1.5 pt-4 min-[480px]:grid-cols-[minmax(96px,34%)_1fr] min-[480px]:gap-3 md:grid-cols-[minmax(160px,30%)_1fr] md:gap-6">
            <span className="block h-6 w-[70%] animate-pulse rounded bg-stone-200 motion-reduce:animate-none" />
            <div>
              <span className="mb-1.5 block h-3.5 w-[95%] animate-pulse rounded bg-stone-200 motion-reduce:animate-none" />
              <span className="block h-3.5 w-[60%] animate-pulse rounded bg-stone-200 motion-reduce:animate-none" />
            </div>
          </div>
        )}

        {(status === "filled" || status === "success") && (
          <dl className="m-0 grid grid-cols-1 gap-0.5 min-[480px]:grid-cols-[minmax(112px,42%)_1fr] min-[480px]:gap-3 md:grid-cols-[minmax(160px,46%)_1fr] md:gap-4">
            <Field icon={HashIcon} label="Código Spool" reserve>
              <span
                title={codigo}
                className="block truncate text-[15px] leading-6 min-[380px]:text-base min-[400px]:text-lg md:text-xl md:leading-8 font-bold tabular-nums text-stone-900"
              >
                {codigo || <Placeholder />}
              </span>
            </Field>
            <Field icon={TextIcon} label="Descrição">
              <span
                title={descricao}
                tabIndex={0}
                className="line-clamp-2 text-xs leading-4 min-[400px]:text-[13px] min-[480px]:text-sm min-[480px]:leading-5 md:text-[15px] text-stone-600 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
              >
                {descricao || <Placeholder />}
              </span>
            </Field>
          </dl>
        )}
      </div>

      {status === "success" && (
        <span className="sr-only">SPOOL {codigo} lido</span>
      )}
    </section>
  );
}
