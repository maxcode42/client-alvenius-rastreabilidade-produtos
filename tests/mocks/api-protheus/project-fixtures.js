/*
 * Fixtures de projeto do mock Protheus (PROVISÓRIAS).
 * Origem: docs/architecture/project-api-contract.md (seções 2 e 3) e prints fase-7/02,
 * fase-8/05, fase-9/01-03 e fase-10/01-03. Valores fictícios; ID suposto (chave).
 * Único módulo de dados de projeto: usado pelo mock local (start-mock.js), pelos
 * containers protheus-mock-1/2 (mesmo start-mock.js) e pelos testes Jest (orchestrator).
 */

const { STATUS_CODE } = require("../../../types/status-code");
const noProjects = require("./no-projects");

const PROJECT_ID_PATTERN = /^[A-Za-z0-9._-]{1,30}$/;

/* R6 (cópia CommonJS da regra de util/project, que é ESM e roda só no app) */
function isValidProjectId(id) {
  return typeof id === "string" && PROJECT_ID_PATTERN.test(id);
}

const PROJECT_IDS = {
  EXECUTION: "PRJ-2026-0414",
  COMPLETED: "PRJ-2026-0427",
  WITHOUT_SPOOLS: "PRJ-2026-0450",
  PLANNING: "PRJ-2026-0501",
  /* leituras por projeto respondem HTTP 503 (Protheus indisponível) */
  UNAVAILABLE: "PRJ-UNAVAILABLE",
};

const PROJECTS = [
  {
    ID: "PRJ-2026-0414",
    STATUS: "Execução",
    CODIGO: "PRJ-2026-0414",
    NOME: "Adutora Industrial Usina Paraná   ",
    CLIENTE: "Usina Paraná Bioenergia S.A.   ",
    DTINIC: "20260812",
    DTPREV: "20261218",
    DESCRI:
      "Spools em aço carbono DN 300 a DN 600 para linha de adução de água bruta.",
    QTDSPOOL: 40,
    QTDSPOOLOK: 24,
  },
  {
    ID: "PRJ-2026-0427",
    STATUS: "Concluído",
    CODIGO: "PRJ-2026-0427",
    NOME: "Estação Elevatória Norte",
    CLIENTE: "Saneamento Regional Norte",
    DTINIC: "20260302",
    DTPREV: "20260930",
    DESCRI: "Tubulação de recalque com revestimento interno.",
    QTDSPOOL: 12,
    QTDSPOOLOK: 12,
  },
  {
    ID: "PRJ-2026-0450",
    STATUS: "Planejamento",
    CODIGO: "PRJ-2026-0450",
    NOME: "Reservatório Elevado Sul",
    CLIENTE: "Prefeitura Municipal do Sul",
    DTINIC: "20270110",
    DTPREV: "20271130",
    DESCRI: "Projeto sem spools cadastrados.",
    QTDSPOOL: 0,
    QTDSPOOLOK: 0,
  },
  {
    ID: "PRJ-2026-0501",
    STATUS: "Execução",
    CODIGO: "PRJ-2026-0501",
    NOME: "Linha de Recalque Leste",
    CLIENTE: "Companhia de Águas do Leste",
    DTINIC: "20260915",
    DTPREV: "20270228",
    DESCRI: "Spools DN 200 com pintura epóxi.",
    QTDSPOOL: 20,
    QTDSPOOLOK: 5,
  },
  /*
   * Projeto vazio para preview: aparece na lista/seleção e nenhum item
   * (caldeiraria, revestimento, pintura, transferência, spool) o referencia;
   * as listas respondem objects: [] (transferência com STATUS_LIST).
   */
  {
    ID: "PRJ-VAZIO",
    STATUS: "Planejamento",
    CODIGO: "PRJ-VAZIO",
    NOME: "Projeto Vazio",
    CLIENTE: "Cliente de Teste",
    DTINIC: "20270201",
    DTPREV: "20271231",
    DESCRI: "Projeto sem nenhum item, para preview de estados vazios.",
    QTDSPOOL: 0,
    QTDSPOOLOK: 0,
  },
];

function findProject(id) {
  return PROJECTS.find((project) => project.ID === id) || null;
}

/* PROJECT { COD, NOME } do topo das respostas de leitura (ADR 011) */
function buildProjectHeader(project) {
  return { COD: project.ID, NOME: project.NOME.trim() };
}

function projectError(status, message) {
  return {
    httpStatus: STATUS_CODE.SUCCESS,
    body: { STATUS_CODE: status, MESSAGE: message },
  };
}

/*
 * Valida o `project` (query/body) de uma rota que o exige. Retorna
 * { httpStatus, body } de erro ou null quando válido. O Protheus responde
 * erros de projeto em HTTP 200 com STATUS_CODE no corpo (contrato v2).
 * `readMode` aplica os modos de preview (sem projetos / indisponível).
 */
function checkProject(projectId, { readMode = false } = {}) {
  if (projectId === undefined || projectId === null || projectId === "") {
    return projectError(400, "Projeto ativo não informado");
  }

  if (!isValidProjectId(projectId)) {
    return projectError(400, "Projeto inválido");
  }

  if (readMode && projectId === PROJECT_IDS.UNAVAILABLE) {
    return {
      httpStatus: STATUS_CODE.SERVICE_UNAVAILABLE,
      body: {
        STATUS_CODE: STATUS_CODE.SERVICE_UNAVAILABLE,
        MESSAGE: "Serviço indisponível",
      },
    };
  }

  if ((readMode && noProjects.enabled()) || !findProject(projectId)) {
    return projectError(404, "Projeto não encontrado");
  }

  return null;
}

/*
 * Resposta de leitura por projeto: PROJECT no topo e somente os itens cujo
 * PROJECT_COD é o projeto pedido (o filtro é do Protheus, não da aplicação).
 */
function buildProjectResponse(data, projectId) {
  const project = findProject(projectId);

  return {
    PROJECT: buildProjectHeader(project),
    ...data,
    OBJECTS: (data?.OBJECTS ?? []).filter(
      (item) => item?.PROJECT_COD === projectId,
    ),
  };
}

module.exports = {
  PROJECT_IDS,
  PROJECTS,
  buildProjectHeader,
  buildProjectResponse,
  checkProject,
  findProject,
  isValidProjectId,
};
