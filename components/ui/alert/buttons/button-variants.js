/**
 * Alert Button Variants - Padrão Centralizado
 * Define estilos e comportamentos padronizados para botões de alerta
 */

export const ALERT_BUTTON_VARIANTS = {
  confirm: {
    label: "Confirmar",
    color: "bg-blue-700 text-white hover:bg-blue-800",
    icon: "CheckCircle2Icon",
  },
  ok: {
    label: "OK",
    color: "bg-blue-700 text-white hover:bg-blue-800",
    icon: "CheckCircle2Icon",
  },
  cancel: {
    label: "Cancelar",
    color: "bg-white text-stone-900 border-stone-300 hover:bg-stone-100",
    icon: "XCircleIcon",
  },
  close: {
    label: "Fechar",
    color: "bg-blue-700 text-white hover:bg-blue-800",
    icon: "XCircleIcon",
  },
  error: {
    label: "Fechar",
    color: "bg-red-600 text-white hover:bg-red-700",
    icon: "XCircleIcon",
  },
};

export const ALERT_BUTTON_BASE_CLASS =
  "flex flex-row justify-center items-center gap-2 text-sm md:text-base px-4 min-h-12 rounded-sm transition-colors";

export function getAlertButtonClasses(variant) {
  if (!ALERT_BUTTON_VARIANTS[variant]) {
    console.warn(`Invalid alert button variant: ${variant}`);
    return ALERT_BUTTON_BASE_CLASS;
  }

  return `${ALERT_BUTTON_BASE_CLASS} ${ALERT_BUTTON_VARIANTS[variant].color}`;
}

export function getAlertButtonLabel(variant) {
  return ALERT_BUTTON_VARIANTS[variant]?.label || variant;
}

export function getAlertButtonIcon(variant) {
  return ALERT_BUTTON_VARIANTS[variant]?.icon || null;
}
