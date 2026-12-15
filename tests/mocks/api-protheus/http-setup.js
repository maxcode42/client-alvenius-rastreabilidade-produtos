const crypto = require("node:crypto");

const { STATUS_CODE } = require("../../../types/status-code");
const { SPECIAL_PASSWORD_USER } = require("./special-password-user");
const { registerProjectRoutes } = require("./project-routes");
const rotatingSpool = require("./rotating-spool");
const {
  buildProjectHeader,
  buildProjectResponse,
  checkProject,
  findProject,
  isValidProjectId,
} = require("./project-fixtures");

/*
 * Contrato v2 (ADR 011): `project` obrigatório em id, lista, new, product,
 * transfer e componente; respostas com chaves em MAIÚSCULAS, PROJECT no topo
 * e PROJECT_COD por item. O filtro por projeto é feito aqui (o Protheus), não
 * na aplicação. Itens sem projeto não existem: nenhum projeto os recebe.
 */

const P0414 = "PRJ-2026-0414";
const P0427 = "PRJ-2026-0427";
const P0501 = "PRJ-2026-0501";

const PROCESSES = ["CA", "RR", "PI"];

function sendJson(res, httpStatus, body) {
  res.writeHead(httpStatus, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

function sendNotFound(res, message = "ERROR ao criar registro") {
  sendJson(res, STATUS_CODE.NOT_FOUND, {
    STATUS_CODE: STATUS_CODE.NOT_FOUND,
    MESSAGE: message,
  });
}

function sendCreated(res) {
  sendJson(res, STATUS_CODE.CREATE, {
    STATUS_CODE: STATUS_CODE.CREATE,
    MESSAGE: "Registro importado com sucesso",
  });
}

/* Responde o erro de projeto (400/404/503) e devolve true; false se válido */
function rejectProject(res, projectId, { readMode = false } = {}) {
  const error = checkProject(projectId, { readMode });

  if (!error) return false;

  sendJson(res, error.httpStatus, error.body);

  return true;
}

/* ---------- Spools (id, lista) ---------- */

const SPOOL_DESCRIPTION = "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI";

function buildSpool({
  cod,
  project,
  process,
  status,
  date,
  hour = "16:09",
  done = false,
}) {
  return {
    PROJECT_COD: project,
    COD: cod,
    DTINIC: date,
    HRINIC: hour,
    DTSAID: done ? "20260825" : "        ",
    HRSAID: done ? "14:30" : "     ",
    PROCES: process,
    STATUS: status,
    DESCRI: SPOOL_DESCRIPTION,
    HISTORICO: [{ DATE: "20260801", PROCESS: process, STATUS: "SU" }],
  };
}

const FIND_SPOOL = buildSpool({
  cod: "SP041500345003 ",
  project: P0414,
  process: "CA",
  status: "EX",
  date: "20260416",
});

FIND_SPOOL.HISTORICO.push({ DATE: "20260810", PROCESS: "RR", STATUS: "SU" });

const BASE_SPOOLS = {
  CA: [
    ["SP041400049028 ", P0414, "16:09"],
    ["SP041400049029 ", P0414, "16:20"],
    ["SP041400049030 ", P0427, "16:30"],
  ].map(([cod, project, hour]) =>
    buildSpool({
      cod,
      project,
      hour,
      process: "CA",
      status: "EX",
      date: "20260416",
    }),
  ),
  RR: [
    ["SP041400049347 ", P0414, "16:09"],
    ["SP041400049348 ", P0427, "17:09"],
  ].map(([cod, project, hour]) =>
    buildSpool({
      cod,
      project,
      hour,
      process: "RR",
      status: "FI",
      date: "20260417",
    }),
  ),
  PI: [
    ["SP041400049044 ", P0414, "16:09"],
    ["SP041400049045 ", P0427, "16:30"],
  ].map(([cod, project, hour]) =>
    buildSpool({
      cod,
      project,
      hour,
      process: "PI",
      status: "RE",
      date: "20260422",
    }),
  ),
};

/* Spools extras: status variados; FI concluído com saída. 0450 e VAZIO sem itens */
const EXTRA_SPOOLS = {
  [P0414]: ["RE", "PU", "FI", "FI", "RO"],
  [P0427]: ["EX", "FI", "RO"],
  [P0501]: ["EX", "PU", "FI"],
};
const SPOOL_PROCESS_INDEX = { CA: "01", RR: "02", PI: "03" };

function buildExtraSpools(process) {
  return Object.entries(EXTRA_SPOOLS).flatMap(([projectId, statuses]) =>
    statuses.map((status, index) =>
      buildSpool({
        cod: `SP${projectId.slice(-4)}${SPOOL_PROCESS_INDEX[process]}${String(
          900001 + index,
        ).padStart(6, "0")} `,
        project: projectId,
        process,
        status,
        date: "20260820",
        hour: `0${8 + index}:00`,
        done: status === "FI",
      }),
    ),
  );
}

/* ---------- Transferências (transfer, componente) ---------- */

const STATUS_LIST = [
  { SIGLA: "SC", ORDEM: 1, STATUS: "Aguardando SC" },
  { SIGLA: "PV", ORDEM: 2, STATUS: "Aguardando PV" },
  { SIGLA: "RO", ORDEM: 3, STATUS: "Aguardando ROM" },
  { SIGLA: "NF", ORDEM: 4, STATUS: "Aguardando NF" },
  { SIGLA: "EM", ORDEM: 5, STATUS: "Nota Emitida" },
];

const SUPPLIERS = {
  FLANJACO: ["005436", "GRUPO – FLANJACO    "],
  SOJATO: ["003295", "SO JATO"],
  PROJATO: ["005455", "PROJATO JATEAMENTO E"],
};

function buildTransfer({
  project,
  sigla,
  codigo,
  spools,
  start,
  end = ["", ""],
  from = SUPPLIERS.FLANJACO,
  to = SUPPLIERS.SOJATO,
}) {
  return {
    PROJECT_COD: project,
    SIGLA: sigla,
    DTINI: start,
    HRINI: "00:00",
    DTFIM: end[0],
    HRFIM: end[1],
    SPOOLS: spools,
    CODIGO: codigo,
    COD_FORNEC1: from[0],
    LOJA_FORNEC1: "01",
    NOME_FORNEC1: from[1],
    COD_FORNEC2: to[0],
    LOJA_FORNEC2: "01",
    NOME_FORNEC2: to[1],
  };
}

/* Itens base (somente CA); RR/PI só recebem os extras */
const BASE_TRANSFER = {
  process: [
    buildTransfer({
      project: P0414,
      sigla: "EM",
      codigo: "000004",
      spools: ["SP041500345010 "],
      start: "2026-08-10",
      end: ["2026-08-20", "10:00"],
    }),
    buildTransfer({
      project: P0427,
      sigla: "RO",
      codigo: "000005",
      spools: ["SP041500345011 "],
      start: "2026-08-12",
    }),
    buildTransfer({
      project: P0414,
      sigla: "NF",
      codigo: "000001",
      spools: ["SP041500345003 ", "SP041500345004 "],
      start: "2026-08-21",
    }),
    buildTransfer({
      project: P0414,
      sigla: "PV",
      codigo: "000002",
      spools: ["SP041500302009 ", "SP041500426020 "],
      start: "2026-09-01",
      end: ["2026-09-10", ""],
      to: SUPPLIERS.FLANJACO,
    }),
    buildTransfer({
      project: P0427,
      sigla: "SC",
      codigo: "000003",
      spools: ["SP041500230006 ", "SP041500232006 "],
      start: "2026-08-03",
      to: SUPPLIERS.PROJATO,
    }),
  ],
  component: [
    buildTransfer({
      project: P0414,
      sigla: "EM",
      codigo: "000004",
      spools: ["TJPLPL50K000312 "],
      start: "2026-08-10",
      end: ["2026-08-20", "10:00"],
    }),
    buildTransfer({
      project: P0427,
      sigla: "RO",
      codigo: "000005",
      spools: ["TJPLPL50K000313 "],
      start: "2026-08-12",
    }),
    buildTransfer({
      project: P0414,
      sigla: "SC",
      codigo: "000001",
      spools: ["TJPLPL50K000311 ", "FLW21224113Z211 "],
      start: "2026-08-15",
    }),
    buildTransfer({
      project: P0414,
      sigla: "PV",
      codigo: "000002",
      spools: ["FLW21224113Z211 ", "TJPLPL50K000311 "],
      start: "2026-08-21",
      end: ["2026-09-10", ""],
      to: SUPPLIERS.FLANJACO,
    }),
    buildTransfer({
      project: P0427,
      sigla: "NF",
      codigo: "000003",
      spools: ["TJPLPL50K000311 ", "FLW21224113Z211 "],
      start: "2026-09-01",
      to: SUPPLIERS.PROJATO,
    }),
  ],
};

/* Siglas extras por [rota][processo][projeto] (EM = concluído, com DTFIM) */
const EXTRA_TRANSFER = {
  process: {
    CA: {
      [P0414]: ["SC", "RO", "EM"],
      [P0427]: ["EM", "EM"],
      [P0501]: ["PV", "NF", "EM"],
    },
    RR: {
      [P0414]: ["SC", "RO", "NF", "EM"],
      [P0427]: ["PV", "EM", "EM"],
      [P0501]: ["SC", "EM"],
    },
    PI: {
      [P0414]: ["PV", "NF", "EM", "EM"],
      [P0427]: ["RO", "EM", "EM"],
      [P0501]: ["NF", "EM"],
    },
  },
  component: {
    CA: {
      [P0414]: ["NF", "EM"],
      [P0427]: ["EM", "EM"],
      [P0501]: ["SC", "PV", "EM"],
    },
    RR: {
      [P0414]: ["SC", "PV", "NF", "EM", "EM"],
      [P0427]: ["RO", "NF", "EM", "EM"],
      [P0501]: ["SC", "PV", "EM"],
    },
    PI: {
      [P0414]: ["SC", "PV", "NF", "EM", "EM"],
      [P0427]: ["RO", "NF", "EM", "EM"],
      [P0501]: ["SC", "PV", "EM"],
    },
  },
};

function buildExtraTransfers(kind, process) {
  const byProject = EXTRA_TRANSFER[kind]?.[process] || {};

  return Object.entries(byProject).flatMap(([projectId, siglas]) =>
    siglas.map((sigla, index) => {
      const done = sigla === "EM";
      const day = String(10 + index).padStart(2, "0");
      const suffix = projectId.slice(-4);

      return buildTransfer({
        project: projectId,
        sigla,
        codigo: `X${kind === "process" ? "P" : "C"}${process}${suffix}${index + 1}`,
        spools: [`${kind === "process" ? "SP" : "TJ"}${suffix}${index + 1} `],
        start: `2026-08-${day}`,
        end: done ? [`2026-09-${day}`, "10:00"] : ["", ""],
      });
    }),
  );
}

function listTransfers(kind, process) {
  const base = process === "CA" ? BASE_TRANSFER[kind] : [];

  return [...base, ...buildExtraTransfers(kind, process)];
}

function handleTransferRead(kind) {
  return async (_req, res, { query }) => {
    const { process, project } = query || {};

    if (rejectProject(res, project, { readMode: true })) return;

    if (!PROCESSES.includes(process)) return sendNotFound(res);

    sendJson(
      res,
      STATUS_CODE.SUCCESS,
      buildProjectResponse(
        { STATUS_LIST, OBJECTS: listTransfers(kind, process) },
        project,
      ),
    );
  };
}

function handleTransferCreate() {
  return async (req, res) => {
    const { project, processo } = req.body || {};

    if (rejectProject(res, project)) return;

    if (!PROCESSES.includes(processo)) return sendNotFound(res);

    sendCreated(res);
  };
}

/* ---------- Fornecedores (sem projeto) ---------- */

const SUPPLIER_LIST = {
  CA: [
    ["003385", "PETROPASY TECNOLOGIA"],
    ["003671", "BENAZZI             "],
    ["004449", "CORFAL              "],
  ],
  RR: [
    ["003295", "SO JATO             "],
    ["004449", "CORFAL              "],
    ["005455", "PROJATO JATEAMENTO E"],
  ],
  PI: [
    ["003385", "PETROPASY TECNOLOGIA"],
    ["003671", "BENAZZI             "],
    ["004449", "CORFAL              "],
  ],
};

function httpSetup({ on }) {
  registerProjectRoutes({ on });

  /* MOCK: STATUS */
  on("GET", "/", async (_req, res) => {
    sendJson(res, STATUS_CODE.SUCCESS, {
      STATUS_CODE: STATUS_CODE.SUCCESS,
      MESSAGE: "Status comunicação realizado com api externa.",
    });
  });

  /* MOCK: SESSION / TOKEN */
  on("POST", "/api/oauth2/v1/token", async (req, res, { query }) => {
    const { username, password } = query;

    const isDefaultUser =
      username === process.env.USERNAME_TEST &&
      password === process.env.PASSWORD_TEST;
    const isSpecialUser =
      username === SPECIAL_PASSWORD_USER.username &&
      password === SPECIAL_PASSWORD_USER.password;

    if (!isDefaultUser && !isSpecialUser) {
      return sendJson(res, STATUS_CODE.UNAUTHORIZED, {
        CODE: STATUS_CODE.UNAUTHORIZED,
        MESSAGE: "invalid_grant",
      });
    }

    sendJson(res, STATUS_CODE.SUCCESS, {
      ACCESS_TOKEN: crypto.randomBytes(48).toString("hex"),
      STATUS_CODE: STATUS_CODE.SUCCESS,
    });
  });

  /* MOCK: CREATE REGISTER (QrCode.PROJECT_COD obrigatório) */
  on("POST", "/wsrastreio", async (req, res) => {
    const projectId = req.body?.QrCode?.PROJECT_COD;

    if (projectId === undefined || projectId === null || projectId === "") {
      return sendJson(res, STATUS_CODE.SUCCESS, {
        STATUS_CODE: 400,
        MESSAGE: "Projeto ativo não informado",
      });
    }

    if (!isValidProjectId(projectId)) {
      return sendJson(res, STATUS_CODE.SUCCESS, {
        STATUS_CODE: 400,
        MESSAGE: "Projeto inválido",
      });
    }

    if (!findProject(projectId)) {
      return sendJson(res, STATUS_CODE.SUCCESS, {
        STATUS_CODE: 404,
        MESSAGE: "Projeto não encontrado",
      });
    }

    sendCreated(res);
  });

  /* MOCK: FIND REGISTER */
  on("GET", "/wsrastreio/id", async (_req, res, { query }) => {
    const { spool, project } = query || {};

    if (rejectProject(res, project, { readMode: true })) return;

    const items = [];

    if (rotatingSpool.enabled() && rotatingSpool.isRotatingCode(spool)) {
      items.push(rotatingSpool.current());
    } else if (String(spool).trim() === FIND_SPOOL.COD.trim()) {
      items.push(FIND_SPOOL);
    }

    const response = buildProjectResponse({ OBJECTS: items }, project);

    if (response.OBJECTS.length === 0) {
      return sendNotFound(res, "ERROR ao buscar registro");
    }

    sendJson(res, STATUS_CODE.SUCCESS, response);
  });

  /* MOCK PROCESS FLOW */
  on("GET", "/wsrastreio/lista", async (_req, res, { query }) => {
    const { sigla, project } = query || {};

    if (rejectProject(res, project, { readMode: true })) return;

    if (!SPOOL_PROCESS_INDEX[sigla]) return sendNotFound(res);

    const objects = [...BASE_SPOOLS[sigla], ...buildExtraSpools(sigla)];

    if (rotatingSpool.enabled()) objects.push(rotatingSpool.tick(sigla));

    sendJson(
      res,
      STATUS_CODE.SUCCESS,
      buildProjectResponse({ OBJECTS: objects }, project),
    );
  });

  on("POST", "/wsrastreio/new", async (req, res) => {
    const { project, processo } = req.body || {};

    if (rejectProject(res, project)) return;

    if (
      rotatingSpool.enabled() &&
      rotatingSpool.isRotatingCode(
        req.body?.SPOOL ?? req.body?.spool ?? req.body?.codigo,
      )
    ) {
      rotatingSpool.setProcess(processo);
    }

    if (!PROCESSES.includes(processo)) return sendNotFound(res);

    sendCreated(res);
  });

  /* MOCK: SUPPLIER */
  on("GET", "/wsrastreio/list_fornec", async (req, res, { query }) => {
    const suppliers = SUPPLIER_LIST[query?.process];

    if (!suppliers) return sendNotFound(res);

    sendJson(res, STATUS_CODE.SUCCESS, {
      OBJECTS: suppliers.map(([CODIGO, NOME]) => ({
        CODIGO,
        LOJA: "01",
        NOME,
      })),
    });
  });

  /* MOCK: TRANSFER */
  on("GET", "/wsrastreio/transfer", handleTransferRead("process"));
  on("POST", "/wsrastreio/transfer", handleTransferCreate());

  /* MOCK PROCESS COMPONENT TRANSFER */
  on("GET", "/wsrastreio/componente", handleTransferRead("component"));
  on("POST", "/wsrastreio/componente", handleTransferCreate());

  /* MOCK: COMPONENT */
  on("GET", "/wsrastreio/product", async (_req, res, { query }) => {
    const { ccodpro, project } = query || {};

    if (rejectProject(res, project, { readMode: true })) return;

    const component = {
      CODIGO: "FLW21224117Z211",
      DESCRICAO:
        "FL 711MM SOLTO PR AWWAC207 CLD DES:AMR-1006916-06-ALV-CP0096-0410-PI-SD-00002",
      MESSAGE: "Produto cadastrado",
    };

    if (String(ccodpro).trim() !== component.CODIGO) {
      return sendNotFound(res, "Produto não encontrado");
    }

    sendJson(res, STATUS_CODE.SUCCESS, {
      PROJECT: buildProjectHeader(findProject(project)),
      ...component,
    });
  });
}

module.exports = { httpSetup };
