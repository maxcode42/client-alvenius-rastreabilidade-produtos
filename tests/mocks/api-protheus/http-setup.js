const crypto = require("node:crypto");

const { STATUS_CODE } = require("../../../types/status-code");
const { registerProjectRoutes } = require("./project-routes");
const rotatingSpool = require("./rotating-spool");
const noProjects = require("./no-projects");
const {
  applyProjectToTransfer,
  validateWriteProject,
} = require("./project-fixtures");

/*
 * Itens extras (determinísticos) por processo/projeto. Os itens originais de
 * cada rota permanecem; os extras completam as quantidades por projeto.
 * PRJ-2026-0450 e PRJ-VAZIO nunca recebem itens.
 */
const EXTRA_PROJECT_NAMES = {
  "PRJ-2026-0414": "Adutora Industrial Usina Paraná",
  "PRJ-2026-0427": "Estação Elevatória Norte",
  "PRJ-2026-0501": "Linha de Recalque Leste",
};

const TRANSFER_STATUS_TEXT = {
  SC: "Aguardando SC",
  PV: "Aguardando PV",
  RO: "Aguardando ROM",
  NF: "Aguardando NF",
  EM: "Nota Emitida",
};

/* Siglas extras por [rota][processo][projeto] (EM = concluído, com DTFIM) */
const EXTRA_TRANSFER = {
  process: {
    CA: {
      "PRJ-2026-0414": ["SC", "RO", "EM"],
      "PRJ-2026-0427": ["EM", "EM"],
      "PRJ-2026-0501": ["PV", "NF", "EM"],
    },
    RR: {
      "PRJ-2026-0414": ["SC", "RO", "NF", "EM"],
      "PRJ-2026-0427": ["PV", "EM", "EM"],
      "PRJ-2026-0501": ["SC", "EM"],
    },
    PI: {
      "PRJ-2026-0414": ["PV", "NF", "EM", "EM"],
      "PRJ-2026-0427": ["RO", "EM", "EM"],
      "PRJ-2026-0501": ["NF", "EM"],
    },
  },
  component: {
    CA: {
      "PRJ-2026-0414": ["NF", "EM"],
      "PRJ-2026-0427": ["EM", "EM"],
      "PRJ-2026-0501": ["SC", "PV", "EM"],
    },
    RR: {
      "PRJ-2026-0414": ["SC", "PV", "NF", "EM", "EM"],
      "PRJ-2026-0427": ["RO", "NF", "EM", "EM"],
      "PRJ-2026-0501": ["SC", "PV", "EM"],
    },
    PI: {
      "PRJ-2026-0414": ["SC", "PV", "NF", "EM", "EM"],
      "PRJ-2026-0427": ["RO", "NF", "EM", "EM"],
      "PRJ-2026-0501": ["SC", "PV", "EM"],
    },
  },
};

function buildExtraTransferItems(kind, process) {
  const byProject = EXTRA_TRANSFER[kind]?.[process] || {};
  const items = [];

  Object.entries(byProject).forEach(([projectId, siglas]) => {
    const suffix = projectId.slice(-4);

    siglas.forEach((sigla, index) => {
      const done = sigla === "EM";
      const day = String(10 + index).padStart(2, "0");

      items.push({
        SIGLA: sigla,
        STATUS: TRANSFER_STATUS_TEXT[sigla],
        DTINI: `2026-08-${day}`,
        HRINI: "00:00",
        DTFIM: done ? `2026-09-${day}` : "",
        HRFIM: done ? "10:00" : "",
        SPOOLS: [`${kind === "process" ? "SP" : "TJ"}${suffix}${index + 1} `],
        CODIGO: `X${kind === "process" ? "P" : "C"}${process}${suffix}${index + 1}`,
        COD_FORNEC1: "005436",
        LOJA_FORNEC1: "01",
        NOME_FORNEC1: "GRUPO – FLANJACO    ",
        COD_FORNEC2: "003295",
        LOJA_FORNEC2: "01",
        NOME_FORNEC2: "SO JATO",
        NUM_SC: "      ",
        PEDIDO: "      ",
        ROMANEIO: "      ",
        REVISAO: "  ",
        AET: "S",
        PROCESSO: process,
        PROJETO: {
          id: projectId,
          nome: EXTRA_PROJECT_NAMES[projectId],
        },
      });
    });
  });

  return items;
}

function withExtraTransfer(data, kind, process) {
  if (!data?.objects) return data;

  return {
    ...data,
    objects: [...data.objects, ...buildExtraTransferItems(kind, process)],
  };
}

/* Spools extras de /wsrastreio/lista: status variados; FI concluído com saída */
const EXTRA_SPOOLS = {
  "PRJ-2026-0414": ["RE", "PU", "FI", "FI", "RO"],
  "PRJ-2026-0427": ["EX", "FI", "RO"],
  "PRJ-2026-0501": ["EX", "PU", "FI"],
};
const SPOOL_PROCESS_INDEX = { CA: "01", RR: "02", PI: "03" };

function buildExtraSpools(process) {
  const items = [];

  Object.entries(EXTRA_SPOOLS).forEach(([projectId, statuses]) => {
    const suffix = projectId.slice(-4);

    statuses.forEach((status, index) => {
      const done = status === "FI";
      const seq = String(900001 + index).padStart(6, "0");

      items.push({
        COD: `SP${suffix}${SPOOL_PROCESS_INDEX[process]}${seq} `,
        SEQ: "    ",
        DTENTR: "20260820",
        DTINIC: "20260820",
        HRINIC: `0${8 + index}:00`,
        DTSAID: done ? "20260825" : "        ",
        HRSAID: done ? "14:30" : "     ",
        USER: "lucas.penha                   ",
        PROCES: process,
        STATUS: status,
        DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
        PROJETO: { id: projectId, nome: EXTRA_PROJECT_NAMES[projectId] },
      });
    });
  });

  return items;
}

function addHead(_, res, status) {
  res.writeHead(status, {
    "Content-Type": "application/json",
  });
}

function sendProtheusBody(res, body) {
  res.writeHead(STATUS_CODE.SUCCESS, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

function httpSetup({ on }) {
  registerProjectRoutes({ on });

  /* MOCK: STATUS */
  on("GET", "/", async (req, res) => {
    addHead(req, res, STATUS_CODE.SUCCESS);

    res.end(
      JSON.stringify({
        status_code: STATUS_CODE.SUCCESS,
        message: "Status comunicação realizado com api externa.",
      }),
    );
  });

  /* MOCK: SESSION / TOKEN */
  // on("POST", "/api/oauth2/v1/token", async (req, res, { query, body }) => {
  on("POST", "/api/oauth2/v1/token", async (req, res, { query }) => {
    // const { username, password } = body || {};
    const { username, password } = query;

    if (
      username !== process.env.USERNAME_TEST ||
      password !== process.env.PASSWORD_TEST
    ) {
      addHead(req, res, STATUS_CODE.UNAUTHORIZED);

      return res.end(
        JSON.stringify({
          code: STATUS_CODE.UNAUTHORIZED,
          message: "invalid_grant",
          detailedMessage: "invalid_grant",
        }),
      );
    }

    const token = crypto.randomBytes(48).toString("hex");

    addHead(req, res, STATUS_CODE.SUCCESS);

    return res.end(
      JSON.stringify({
        access_token: token,
        refresh_token: `${token}-${Date.now()}`,
        scope: "default",
        token_type: "Bearer",
        expires_in: 3600,
        status_code: STATUS_CODE.SUCCESS,
        hasMFA: false,
      }),
    );
  });

  /* MOCK: CREATE REGISTER */
  on("POST", "/wsrastreio", async (req, res) => {
    const qrCode = req.body?.QrCode || {};
    const projectError = validateWriteProject(
      qrCode.PROJETO,
      Object.hasOwn(qrCode, "PROJETO"),
    );

    if (projectError) return sendProtheusBody(res, projectError);

    addHead(req, res, STATUS_CODE.CREATE);

    res.end(
      JSON.stringify({
        status: "Created",
        status_code: STATUS_CODE.CREATE,
        message: "Registro importado com sucesso",
      }),
    );
  });

  /* MOCK: FIND REGISTER */
  on("GET", "/wsrastreio/id", async (req, res, { query }) => {
    const { spool } = query || {};

    const objectResponse = {
      COD: "SP041500345003 ",
      SEQ: "    ",
      DTENTR: "20260416",
      DTINIC: "20260416",
      HRINIC: "16:09",
      DTSAID: "        ",
      HRSAID: "     ",
      USER: "lucas.penha                   ",
      PROCES: "CA",
      STATUS: "EX",
      DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
      PROJETO: { id: "PRJ-2026-0414", nome: "Adutora" },
    };

    if (rotatingSpool.enabled() && rotatingSpool.isRotatingCode(spool)) {
      addHead(req, res, STATUS_CODE.SUCCESS);

      return res.end(JSON.stringify({ objects: [rotatingSpool.current()] }));
    }

    if (String(spool).trim() === String(objectResponse.COD).trim()) {
      addHead(req, res, STATUS_CODE.SUCCESS);

      return res.end(
        JSON.stringify({
          objects: [objectResponse],
        }),
      );
    }

    addHead(req, res, STATUS_CODE.NOT_FOUND);

    return res.end(
      JSON.stringify({
        status: "NotFound",
        status_code: STATUS_CODE.NOT_FOUND,
        message: "ERROR ao buscar registro",
      }),
    );
  });

  /* MOCK PROCESS FLOW */
  on("GET", "/wsrastreio/lista", async (req, res, { query }) => {
    const { sigla } = query || {};

    const result = {
      CA: {
        data: {
          objects: [
            {
              COD: "SP041400049028 ",
              SEQ: "    ",
              DTENTR: "20260416",
              DTINIC: "20260416",
              HRINIC: "16:09",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "CA",
              STATUS: "EX",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: { id: "PRJ-2026-0414", nome: "Adutora" },
            },
            {
              COD: "SP041400049029 ",
              SEQ: "    ",
              DTENTR: "20260416",
              DTINIC: "20260416",
              HRINIC: "16:20",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "CA",
              STATUS: "EX",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: "PRJ-2026-0414",
            },
            {
              COD: "SP041400049030 ",
              SEQ: "    ",
              DTENTR: "20260416",
              DTINIC: "20260416",
              HRINIC: "16:30",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "CA",
              STATUS: "EX",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: { id: "PRJ-2026-0427", nome: "Outro projeto" },
            },
            {
              COD: "SP041400049031 ",
              SEQ: "    ",
              DTENTR: "20260416",
              DTINIC: "20260416",
              HRINIC: "16:40",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "CA",
              STATUS: "EX",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      RR: {
        data: {
          objects: [
            {
              COD: "SP041400049347 ",
              SEQ: "    ",
              DTENTR: "20260417",
              DTINIC: "20260417",
              HRINIC: "16:09",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "RR",
              STATUS: "FI",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: { id: "PRJ-2026-0414", nome: "Adutora" },
            },
            {
              COD: "SP041400049348 ",
              SEQ: "    ",
              DTENTR: "20260417",
              DTINIC: "20260417",
              HRINIC: "17:09",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "RR",
              STATUS: "FI",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: { id: "PRJ-2026-0427", nome: "Outro projeto" },
            },
            {
              COD: "SP041400049349 ",
              SEQ: "    ",
              DTENTR: "20260417",
              DTINIC: "20260417",
              HRINIC: "17:15",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "RR",
              STATUS: "FI",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: "",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      PI: {
        data: {
          objects: [
            {
              COD: "SP041400049044 ",
              SEQ: "    ",
              DTENTR: "20260422",
              DTINIC: "20260422",
              HRINIC: "16:09",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "PI",
              STATUS: "RE",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: { id: "PRJ-2026-0414", nome: "Adutora" },
            },
            {
              COD: "SP041400049045 ",
              SEQ: "    ",
              DTENTR: "20260422",
              DTINIC: "20260422",
              HRINIC: "16:30",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "PI",
              STATUS: "RE",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
              PROJETO: "PRJ-2026-0427",
            },
            {
              COD: "SP041400049046 ",
              SEQ: "    ",
              DTENTR: "20260422",
              DTINIC: "20260422",
              HRINIC: "16:40",
              DTSAID: "        ",
              HRSAID: "     ",
              USER: "lucas.penha                   ",
              PROCES: "PI",
              STATUS: "RE",
              DESCRI: "Carretel FS+FF 14pol x 6,35 x 3000mm 150 PSI",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      default: {
        data: {
          status: "NotFound",
          status_code: STATUS_CODE.NOT_FOUND,
          message: "ERROR ao criar registro",
        },
        status: STATUS_CODE.NOT_FOUND,
      },
    };

    const response = result[sigla] || result["default"];

    if (response.data?.objects && SPOOL_PROCESS_INDEX[sigla]) {
      response.data.objects.push(...buildExtraSpools(sigla));
    }

    if (rotatingSpool.enabled() && response.data?.objects) {
      response.data.objects.push(rotatingSpool.tick(sigla));
    }

    if (noProjects.enabled() && response.data?.objects) {
      addHead(req, res, response.status);

      return res.end(
        JSON.stringify({
          ...response.data,
          objects: noProjects.stripProjects(response.data.objects),
        }),
      );
    }

    addHead(req, res, response.status);

    res.end(JSON.stringify(response.data));
  });

  on("POST", "/wsrastreio/new", async (req, res) => {
    const { processo } = req.body;

    if (
      rotatingSpool.enabled() &&
      rotatingSpool.isRotatingCode(
        req.body?.SPOOL ?? req.body?.spool ?? req.body?.codigo,
      )
    ) {
      rotatingSpool.setProcess(processo);
    }
    const responseCreate = {
      status: "Created",
      status_code: STATUS_CODE.CREATE,
      message: "Registro importado com sucesso",
    };

    const result = {
      CA: { data: responseCreate, status: STATUS_CODE.CREATE },
      RR: { data: responseCreate, status: STATUS_CODE.CREATE },
      PI: { data: responseCreate, status: STATUS_CODE.CREATE },
      default: {
        data: {
          status: "NotFound",
          status_code: STATUS_CODE.NOT_FOUND,
          message: "ERROR ao criar registro",
        },
        status: STATUS_CODE.NOT_FOUND,
      },
    };

    const response = result[processo] || result["default"];

    addHead(req, res, response.status);

    res.end(JSON.stringify(response.data));
  });

  /* MOCK: SUPPLIER */
  on("GET", "/wsrastreio/list_fornec", async (req, res, { query }) => {
    const { process } = query;

    const result = {
      CA: {
        data: {
          objects: [
            {
              CODIGO: "003385",
              LOJA: "01",
              NOME: "PETROPASY TECNOLOGIA",
              CALDERARIA: "S",
              REVESTIMENTO: "S",
              PINTURA: " ",
            },
            {
              CODIGO: "003671",
              LOJA: "01",
              NOME: "BENAZZI             ",
              CALDERARIA: "S",
              REVESTIMENTO: "N",
              PINTURA: " ",
            },
            {
              CODIGO: "004449",
              LOJA: "01",
              NOME: "CORFAL              ",
              CALDERARIA: "S",
              REVESTIMENTO: "S",
              PINTURA: "S",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      RR: {
        data: {
          objects: [
            {
              CODIGO: "003295",
              LOJA: "01",
              NOME: "SO JATO             ",
              CALDERARIA: "N",
              REVESTIMENTO: "N",
              PINTURA: "S",
            },
            {
              CODIGO: "004449",
              LOJA: "01",
              NOME: "CORFAL              ",
              CALDERARIA: "S",
              REVESTIMENTO: "S",
              PINTURA: "S",
            },
            {
              CODIGO: "005455",
              LOJA: "01",
              NOME: "PROJATO JATEAMENTO E",
              CALDERARIA: "N",
              REVESTIMENTO: "N",
              PINTURA: "S",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      PI: {
        data: {
          objects: [
            {
              CODIGO: "003385",
              LOJA: "01",
              NOME: "PETROPASY TECNOLOGIA",
              CALDERARIA: "S",
              REVESTIMENTO: "S",
              PINTURA: " ",
            },
            {
              CODIGO: "003671",
              LOJA: "01",
              NOME: "BENAZZI             ",
              CALDERARIA: "S",
              REVESTIMENTO: "N",
              PINTURA: " ",
            },
            {
              CODIGO: "004449",
              LOJA: "01",
              NOME: "CORFAL              ",
              CALDERARIA: "S",
              REVESTIMENTO: "S",
              PINTURA: "S",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      default: {
        data: {
          status: "NotFound",
          status_code: STATUS_CODE.NOT_FOUND,
          message: "ERROR ao criar registro",
        },
        status: STATUS_CODE.NOT_FOUND,
      },
    };

    const response = result[process] || result["default"];

    addHead(req, res, response.status);

    res.end(JSON.stringify(response.data));
  });

  /* MOCK: TRANSFER */
  on("GET", "/wsrastreio/transfer", async (req, res, { query }) => {
    const { process } = query;
    const STATUS_LIST = [
      {
        SIGLA: "SC",
        ORDEM: 1,
        STATUS: "Aguardando SC",
      },
      {
        SIGLA: "PV",
        ORDEM: 2,
        STATUS: "Aguardando PV",
      },
      {
        SIGLA: "RO",
        ORDEM: 3,
        STATUS: "Aguardando ROM",
      },
      {
        SIGLA: "NF",
        ORDEM: 4,
        STATUS: "Aguardando NF",
      },
      {
        SIGLA: "EM",
        ORDEM: 5,
        STATUS: "Nota Emitida",
      },
    ];

    const result = {
      CA: {
        data: {
          STATUS_LIST,
          objects: [
            {
              SIGLA: "EM",
              STATUS: "Nota Emitida",
              DTINI: "2026-08-10",
              HRINI: "00:00",
              DTFIM: "2026-08-20",
              HRFIM: "10:00",
              SPOOLS: ["SP041500345010 "],
              CODIGO: "000004",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "003295",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "SO JATO",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "RO",
              STATUS: "Aguardando ROM",
              DTINI: "2026-08-12",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              SPOOLS: ["SP041500345011 "],
              CODIGO: "000005",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "003295",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "SO JATO",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "NF",
              STATUS: "Aguardando NF",
              DTINI: "2026-08-21",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              SPOOLS: ["SP041500345003 ", "SP041500345004 "],
              CODIGO: "000001",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "003295",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "SO JATO",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "PV",
              STATUS: "Aguardando PV",
              DTINI: "2026-09-01",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              SPOOLS: ["SP041500302009 ", "SP041500426020 "],
              CODIGO: "000002",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "005436",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "GRUPO – FLANJACO    ",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "SC",
              STATUS: "Aguardando SC",
              DTINI: "2026-08-03",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              SPOOLS: ["SP041500230006 ", "SP041500232006 "],
              CODIGO: "000003",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "005455",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "PROJATO JATEAMENTO E",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      RR: {
        data: {
          STATUS_LIST,
          objects: [],
        },
        status: STATUS_CODE.CREATE,
      },
      PI: {
        data: {
          STATUS_LIST,
          objects: [],
        },
        status: STATUS_CODE.CREATE,
      },
      default: {
        data: {
          status: "NotFound",
          status_code: STATUS_CODE.NOT_FOUND,
          message: "ERROR ao criar registro",
        },
        status: STATUS_CODE.NOT_FOUND,
      },
    };

    const response = result[process] || result["default"];

    addHead(req, res, response.status);

    res.end(
      JSON.stringify(
        response.data?.objects
          ? applyProjectToTransfer(
              withExtraTransfer(response.data, "process", process),
              query.projeto,
            )
          : response.data,
      ),
    );
  });

  on("POST", "/wsrastreio/transfer", async (req, res) => {
    const { processo } = req.body;

    const projectError = validateWriteProject(
      req.body?.projeto,
      Object.hasOwn(req.body || {}, "projeto"),
    );

    if (projectError) return sendProtheusBody(res, projectError);

    const responseCreate = {
      status: "Created",
      status_code: STATUS_CODE.CREATE,
      message: "Registro importado com sucesso",
    };
    const result = {
      CA: { data: responseCreate, status: STATUS_CODE.CREATE },
      RR: { data: responseCreate, status: STATUS_CODE.CREATE },
      PI: { data: responseCreate, status: STATUS_CODE.CREATE },
      default: {
        data: {
          status: "NotFound",
          status_code: STATUS_CODE.NOT_FOUND,
          message: "ERROR ao criar registro",
        },
        status: STATUS_CODE.NOT_FOUND,
      },
    };

    const response = result[processo] || result["default"];

    addHead(req, res, response.status);

    res.end(JSON.stringify(response.data));
  });

  /* MOCK PROCESS COMPONENT TRANSFER */
  on("GET", "/wsrastreio/componente", async (req, res, { query }) => {
    const { process } = query || {};
    const STATUS_LIST = [
      {
        SIGLA: "SC",
        ORDEM: 1,
        STATUS: "Aguardando SC",
      },
      {
        SIGLA: "PV",
        ORDEM: 2,
        STATUS: "Aguardando PV",
      },
      {
        SIGLA: "RO",
        ORDEM: 3,
        STATUS: "Aguardando ROM",
      },
      {
        SIGLA: "NF",
        ORDEM: 4,
        STATUS: "Aguardando NF",
      },
      {
        SIGLA: "EM",
        ORDEM: 5,
        STATUS: "Nota Emitida",
      },
    ];

    const result = {
      CA: {
        data: {
          STATUS_LIST,
          objects: [
            {
              SIGLA: "EM",
              STATUS: "Nota Emitida",
              DTINI: "2026-08-10",
              HRINI: "00:00",
              DTFIM: "2026-08-20",
              HRFIM: "10:00",
              SPOOLS: ["TJPLPL50K000312 "],
              CODIGO: "000004",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "003295",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "SO JATO",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "RO",
              STATUS: "Aguardando ROM",
              DTINI: "2026-08-12",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              SPOOLS: ["TJPLPL50K000313 "],
              CODIGO: "000005",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "003295",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "SO JATO",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "SC",
              STATUS: "Aguardando SC",
              DTINI: "2026-08-15",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              SPOOLS: ["TJPLPL50K000311 ", "FLW21224113Z211 "],
              CODIGO: "000001",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "003295",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "SO JATO",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "PV",
              STATUS: "Aguardando PV",
              DTINI: "2026-08-21",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              SPOOLS: ["FLW21224113Z211 ", "TJPLPL50K000311 "],
              CODIGO: "000002",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "005436",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "GRUPO – FLANJACO    ",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
            {
              SIGLA: "NF",
              STATUS: "Aguardando NF",
              SPOOLS: ["TJPLPL50K000311 ", "FLW21224113Z211 "],
              DTINI: "2026-09-01",
              HRINI: "00:00",
              DTFIM: "",
              HRFIM: "",
              CODIGO: "000003",
              COD_FORNEC1: "005436",
              LOJA_FORNEC1: "01",
              NOME_FORNEC1: "GRUPO – FLANJACO    ",
              COD_FORNEC2: "005455",
              LOJA_FORNEC2: "01",
              NOME_FORNEC2: "PROJATO JATEAMENTO E",
              NUM_SC: "      ",
              PEDIDO: "      ",
              ROMANEIO: "      ",
              REVISAO: "  ",
              AET: "S",
              PROCESSO: "CA",
            },
          ],
        },
        status: STATUS_CODE.CREATE,
      },
      RR: {
        data: {
          STATUS_LIST,
          objects: [],
        },
        status: STATUS_CODE.CREATE,
      },
      PI: {
        data: {
          STATUS_LIST,
          objects: [],
        },
        status: STATUS_CODE.CREATE,
      },
      default: {
        data: {
          status: "NotFound",
          status_code: STATUS_CODE.NOT_FOUND,
          message: "ERROR ao criar registro",
        },
        status: STATUS_CODE.NOT_FOUND,
      },
    };

    const response = result[process] || result["default"];
    addHead(req, res, response.status);

    res.end(
      JSON.stringify(
        response.data?.objects
          ? applyProjectToTransfer(
              withExtraTransfer(response.data, "component", process),
              query?.projeto,
            )
          : response.data,
      ),
    );
  });

  on("POST", "/wsrastreio/componente", async (req, res) => {
    const { processo } = req.body || {};

    const projectError = validateWriteProject(
      req.body?.projeto,
      Object.hasOwn(req.body || {}, "projeto"),
    );

    if (projectError) return sendProtheusBody(res, projectError);

    const responseCreate = {
      status: "Created",
      status_code: STATUS_CODE.CREATE,
      message: "Registro importado com sucesso",
    };
    const result = {
      CA: { data: responseCreate, status: STATUS_CODE.CREATE },
      RR: { data: responseCreate, status: STATUS_CODE.CREATE },
      PI: { data: responseCreate, status: STATUS_CODE.CREATE },
      default: {
        data: {
          status: "NotFound",
          status_code: STATUS_CODE.NOT_FOUND,
          message: "ERROR ao criar registro",
        },
        status: STATUS_CODE.NOT_FOUND,
      },
    };

    const response = result[processo] || result["default"];

    addHead(req, res, response.status);

    res.end(JSON.stringify(response.data));
  });

  /* MOCK: COMPONENT */
  on("GET", "/wsrastreio/product", async (req, res, { query }) => {
    const { ccodpro } = query;

    const objectResponse = {
      codigo: "FLW21224117Z211",
      descricao:
        "FL 711MM SOLTO PR AWWAC207 CLD DES:AMR-1006916-06-ALV-CP0096-0410-PI-SD-00002",
      message: "Produto cadastrado",
    };

    if (String(ccodpro).trim() === String(objectResponse.codigo).trim()) {
      addHead(req, res, STATUS_CODE.SUCCESS);

      return res.end(JSON.stringify(objectResponse));
    }

    addHead(req, res, STATUS_CODE.NOT_FOUND);

    return res.end(
      JSON.stringify({
        status: "NotFound",
        status_code: STATUS_CODE.NOT_FOUND,
        message: "Produto não encontrado",
      }),
    );
  });
}

module.exports = { httpSetup };
