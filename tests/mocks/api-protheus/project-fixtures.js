/*
 * Fixtures de projeto do mock Protheus (PROVISÓRIAS).
 * Origem: docs/architecture/project-api-contract.md (seções 2 e 3) e prints fase-7/02,
 * fase-8/05, fase-9/01-03 e fase-10/01-03. Valores fictícios; ID suposto (chave).
 * Único módulo de dados de projeto: usado pelo mock local (start-mock.js), pelos
 * containers protheus-mock-1/2 (mesmo start-mock.js) e pelos testes Jest (orchestrator).
 */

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
  /* find/items respondem HTTP 503 (Protheus indisponível) */
  UNAVAILABLE: "PRJ-UNAVAILABLE",
};

/* Quando true, escrita sem `projeto` também falha com 400 (R1 estrita) */
const REQUIRE_PROJECT_ON_WRITE = false;

const PROJECTS = [
  {
    ID: "PRJ-2026-0414",
    NUMERO: "0001",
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
    NUMERO: "0002",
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
    NUMERO: "0003",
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
    NUMERO: "0004",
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
    NUMERO: "0005",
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

/* Itens vinculados (project/items): PROJETO = ID (string); DTFIM vazio = em trânsito */
function buildItem(code, projectId, dateEnd = "") {
  return {
    CODIGO: code,
    DESCRI: `Spool ${code.trim()}`,
    STATUS: dateEnd ? "FI" : "EX",
    DTINI: "2026-08-21",
    DTFIM: dateEnd,
    PROJETO: projectId,
  };
}

const PROJECT_ITEMS = {
  "PRJ-2026-0414": [
    buildItem("SP041400049028 ", "PRJ-2026-0414"),
    buildItem("SP041400049029 ", "PRJ-2026-0414"),
    buildItem("SP041400049030 ", "PRJ-2026-0414"),
    buildItem("SP041400049031 ", "PRJ-2026-0414", "2026-09-10"),
    buildItem("SP041400049032 ", "PRJ-2026-0414", "2026-09-12"),
    buildItem("SP041400049033 ", "PRJ-2026-0414"),
    buildItem("SP041400049034 ", "PRJ-2026-0414", "2026-09-14"),
    buildItem("SP041400049035 ", "PRJ-2026-0414", "2026-09-15"),
  ],
  "PRJ-2026-0427": [
    buildItem("SP042700000001 ", "PRJ-2026-0427", "2026-05-02"),
    buildItem("SP042700000002 ", "PRJ-2026-0427", "2026-05-03"),
    buildItem("SP042700000003 ", "PRJ-2026-0427"),
    buildItem("SP042700000004 ", "PRJ-2026-0427", "2026-05-04"),
  ],
  "PRJ-2026-0450": [],
  "PRJ-VAZIO": [],
  "PRJ-2026-0501": [
    buildItem("SP050100000001 ", "PRJ-2026-0501"),
    buildItem("SP050100000002 ", "PRJ-2026-0501"),
    buildItem("SP050100000003 ", "PRJ-2026-0501", "2026-09-20"),
    buildItem("SP050100000004 ", "PRJ-2026-0501", "2026-09-21"),
  ],
};

/* Mesma regra do domínio: concluído = DTFIM preenchido (contrato 4.3) */
function countItems(objects = []) {
  const completed = objects.filter((o) => String(o?.DTFIM ?? "").trim()).length;

  return {
    inTransit: objects.length - completed,
    completed,
    total: objects.length,
  };
}

/* Transferência: vínculo dos itens do mock existente (CODIGO) a projetos */
const TRANSFER_PROJECT_BY_CODE = {
  "000001": { id: "PRJ-2026-0414", dateEnd: "" },
  "000002": { id: "PRJ-2026-0414", dateEnd: "2026-09-10" },
  "000003": { id: "PRJ-2026-0427", dateEnd: "" },
  "000004": { id: "PRJ-2026-0414", dateEnd: "2026-08-20" },
  "000005": { id: "PRJ-2026-0427", dateEnd: "" },
};

function findProject(id) {
  return PROJECTS.find((project) => project.ID === id) || null;
}

/*
 * Anexa PROJETO {id,nome} aos itens de transferência (sempre) e, quando
 * `projeto` é informado, filtra por ele (R4) e aplica o DTFIM do cenário.
 */
function applyProjectToTransfer(data, projectId) {
  if (projectId && noProjects.enabled()) return { ...data, objects: [] };

  const objects = (data?.objects ?? []).map((item) => {
    const link = TRANSFER_PROJECT_BY_CODE[String(item.CODIGO).trim()];
    const project = link
      ? findProject(link.id)
      : findProject(item?.PROJETO?.id);

    if (!project) return item;

    if (!link) {
      return {
        ...item,
        PROJETO: { id: project.ID, nome: project.NOME.trim() },
      };
    }

    return {
      ...item,
      ...(projectId ? { DTFIM: link.dateEnd } : {}),
      PROJETO: { id: project.ID, nome: project.NOME.trim() },
    };
  });

  return {
    ...data,
    objects: projectId
      ? objects.filter((item) => item?.PROJETO?.id === projectId)
      : objects,
  };
}

/* Validação do `projeto` em escrita: retorna corpo de erro ou null */
function validateWriteProject(projectId, hasKey) {
  if (!hasKey && !REQUIRE_PROJECT_ON_WRITE) return null;

  if (projectId === undefined || projectId === null || projectId === "") {
    return {
      status: "BadRequest",
      status_code: 400,
      message: "Projeto ativo não informado",
    };
  }

  if (!isValidProjectId(projectId)) {
    return {
      status: "BadRequest",
      status_code: 400,
      message: "Projeto inválido",
    };
  }

  if (!findProject(projectId)) {
    return {
      status: "NotFound",
      status_code: 404,
      message: "Projeto não encontrado",
    };
  }

  return null;
}

module.exports = {
  PROJECT_IDS,
  PROJECTS,
  PROJECT_ITEMS,
  REQUIRE_PROJECT_ON_WRITE,
  TRANSFER_PROJECT_BY_CODE,
  applyProjectToTransfer,
  countItems,
  findProject,
  isValidProjectId,
  validateWriteProject,
};
