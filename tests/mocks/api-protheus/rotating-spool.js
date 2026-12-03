/*
 * Spool rotativo (dev manual): ativado por MOCK_ROTATING_SPOOL=true.
 * A cada GET /wsrastreio/lista (qualquer sigla) o contador `n` sobe e o spool
 * é acrescentado à lista com STATUS rotativo. O estado só vive em memória.
 */
const CODE = "SP041500345003";
const STATUSES = ["RE", "EX", "PU", "CO", "FI", "RV", "SU", "RO"];
const PROJECT = { id: "PRJ-2026-0414", nome: "Adutora" };
const DEFAULT_SIGLA = "CA";

const state = { n: 0, sigla: DEFAULT_SIGLA, status: STATUSES[0] };

function enabled() {
  return process.env.MOCK_ROTATING_SPOOL === "true";
}

function isRotatingCode(code) {
  return (
    String(code ?? "")
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase() === CODE
  );
}

function buildItem(sigla, status) {
  return {
    COD: `${CODE} `,
    SEQ: "    ",
    DTENTR: "20260416",
    DTINIC: "20260416",
    HRINIC: "16:09",
    DTSAID: "        ",
    HRSAID: "     ",
    USER: "lucas.penha                   ",
    PROCES: sigla,
    STATUS: status,
    DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
    PROJETO: { ...PROJECT },
  };
}

/* Sobe o contador e devolve o item da vez para a sigla requisitada */
function tick(sigla) {
  state.n += 1;
  state.sigla = sigla;
  state.status = STATUSES[state.n % STATUSES.length];

  return buildItem(state.sigla, state.status);
}

/* Estado atual sem incrementar `n` */
function current() {
  return buildItem(state.sigla, state.status);
}

/* Registro de POST /wsrastreio/new: troca o processo e mantém o status */
function setProcess(sigla) {
  if (sigla) state.sigla = sigla;
}

function snapshot() {
  return { n: state.n, sigla: state.sigla, status: state.status };
}

function reset() {
  state.n = 0;
  state.sigla = DEFAULT_SIGLA;
  state.status = STATUSES[0];
}

module.exports = {
  CODE,
  STATUSES,
  enabled,
  isRotatingCode,
  tick,
  current,
  setProcess,
  snapshot,
  reset,
};
