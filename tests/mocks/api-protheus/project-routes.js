const { STATUS_CODE } = require("../../../types/status-code");
const { PROJECTS } = require("./project-fixtures");
const noProjects = require("./no-projects");

function send(res, httpStatus, body) {
  res.writeHead(httpStatus, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

/* Campos usados pela UI aprovada (contrato v2, ADR 011) */
const PROJECT_FIELDS = [
  "ID",
  "STATUS",
  "CODIGO",
  "NOME",
  "CLIENTE",
  "DTINIC",
  "DTPREV",
  "DESCRI",
  "QTDSPOOL",
  "QTDSPOOLOK",
];

function pickProject(project) {
  return Object.fromEntries(
    PROJECT_FIELDS.map((field) => [field, project[field]]),
  );
}

function registerProjectRoutes({ on }) {
  /* MOCK: PROJECT (somente lista, sem parâmetros; `?id=` não faz parte do contrato) */
  on("GET", "/wsrastreio/project", async (_req, res) => {
    send(res, STATUS_CODE.SUCCESS, {
      OBJECTS: noProjects.enabled() ? [] : PROJECTS.map(pickProject),
    });
  });

  /* Desativado: rota project/items removida do contrato Protheus (ADR 011) */
}

module.exports = { registerProjectRoutes };
