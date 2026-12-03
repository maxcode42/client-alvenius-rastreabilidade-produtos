import { PROCESS_FLOW } from "types/process-flow";

const TITLE_SEPARATOR = "•";
const FLOW_SEPARATOR = "→";

const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : "";

export function formatSpoolTransferTitle(route, fallback = "") {
  const config = PROCESS_FLOW.route[route];
  const origin = capitalize(PROCESS_FLOW.name[config?.acronym]);

  if (!origin) return fallback;

  const destination = capitalize(PROCESS_FLOW.name[config?.acronym_next]);

  const title = `SPOOL ${TITLE_SEPARATOR} ${origin}`;

  return destination ? `${title} ${FLOW_SEPARATOR} ${destination}` : title;
}
