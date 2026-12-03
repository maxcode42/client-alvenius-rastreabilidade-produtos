const { STATUS_CODE } = require("../../../types/status-code");
const {
  PROJECT_IDS,
  PROJECTS,
  PROJECT_ITEMS,
  findProject,
  isValidProjectId,
} = require("./project-fixtures");
const noProjects = require("./no-projects");

function send(res, httpStatus, body) {
  res.writeHead(httpStatus, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

/* Erros do Protheus chegam em HTTP 200 com status_code no corpo (contrato 1) */
function sendProtheusError(res, status, statusCode, message) {
  send(res, STATUS_CODE.SUCCESS, { status, status_code: statusCode, message });
}

function resolveProject(res, query) {
  const id = query.id;

  if (noProjects.enabled() && isValidProjectId(id)) {
    sendProtheusError(res, "NotFound", 404, "Projeto não encontrado");
    return null;
  }

  if (!isValidProjectId(id)) {
    sendProtheusError(res, "BadRequest", 400, "Projeto inválido");
    return null;
  }

  if (id === PROJECT_IDS.UNAVAILABLE) {
    send(res, STATUS_CODE.SERVICE_UNAVAILABLE, {
      status: "ServiceUnavailable",
      status_code: STATUS_CODE.SERVICE_UNAVAILABLE,
      message: "Serviço indisponível",
    });
    return null;
  }

  const project = findProject(id);

  if (!project) {
    sendProtheusError(res, "NotFound", 404, "Projeto não encontrado");
    return null;
  }

  return project;
}

function registerProjectRoutes({ on }) {
  /* MOCK: PROJECT (lista, ou find quando há ?id=) */
  on("GET", "/wsrastreio/project", async (_req, res, { query }) => {
    if (!Object.hasOwn(query || {}, "id")) {
      return send(res, STATUS_CODE.SUCCESS, {
        objects: noProjects.enabled() ? [] : PROJECTS,
      });
    }

    const project = resolveProject(res, query);

    if (project) send(res, STATUS_CODE.SUCCESS, { objects: [project] });
  });

  /* MOCK: PROJECT ITEMS */
  on("GET", "/wsrastreio/project/items", async (_req, res, { query }) => {
    const project = resolveProject(res, query || {});

    if (!project) return;

    const objects = PROJECT_ITEMS[project.ID] || [];

    if (objects.length === 0) {
      return sendProtheusError(res, "NotAllowed", 405, "Sem itens");
    }

    send(res, STATUS_CODE.SUCCESS, { objects });
  });
}

module.exports = { registerProjectRoutes };
