/**
 * Alert Button Variants - Padrão Centralizado
 * Define estilos e comportamentos padronizados para botões de alerta
 */

export const ALERT_BUTTON_VARIANTS = {
  confirm: {
    label: "Confirmar",
    color: "bg-blue-600 hover:bg-blue-700",
    icon: "CheckCircle2Icon",
  },
  ok: {
    label: "OK",
    color: "bg-blue-600 hover:bg-blue-700",
    icon: "CheckCircle2Icon",
  },
  cancel: {
    label: "Cancelar",
    color: "bg-amber-600 hover:bg-amber-700",
    icon: "XCircleIcon",
  },
  close: {
    label: "Fechar",
    color: "bg-red-600 hover:bg-red-700",
    icon: "XCircleIcon",
  },
};

export const ALERT_BUTTON_BASE_CLASS =
  "flex flex-row justify-center items-center gap-2 text-sm px-3 py-1 rounded-sm text-stone-100 h-16 transition-colors";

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
