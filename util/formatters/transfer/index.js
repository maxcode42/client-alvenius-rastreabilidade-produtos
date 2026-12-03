import { PROCESS_FLOW } from "types/process-flow";

const TITLE_SEPARATOR = "•";
const FLOW_SEPARATOR = "→";

const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : "";

function formatTransferTitle(kind, config, fallback) {
  const origin = capitalize(PROCESS_FLOW.name[config?.acronym]);

  if (!origin) return fallback;

  const destination = capitalize(PROCESS_FLOW.name[config?.acronym_next]);

  const title = `${kind} ${TITLE_SEPARATOR} ${origin}`;

  return destination ? `${title} ${FLOW_SEPARATOR} ${destination}` : title;
}

export function formatSpoolTransferTitle(route, fallback = "") {
  return formatTransferTitle("SPOOL", PROCESS_FLOW.route[route], fallback);
}

// Título da transferência de componente: apenas o nome do tipo.
export function formatComponentTransferTitle() {
  return "Componente";
}
