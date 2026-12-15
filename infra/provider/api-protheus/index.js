import retry from "async-retry";
import {
  InternalServerError,
  NotFoundError,
  ServiceError,
  UnauthorizedError,
  ValidationError,
} from "infra/errors";
import { PROCESS_FLOW } from "types/process-flow";
import { STATUS_CODE } from "types/status-code";

import { getProtheusBaseURLs, isTestEnvironment } from "infra/config/env";
import { isValidProjectId } from "util/project";

const getIsTestEnvironment = isTestEnvironment();

const PROJECT_PATH = "wsrastreio/project";
const NO_RETRY = { retryOnFailure: false };

function requireProject(projectId) {
  if (projectId === undefined || projectId === null || projectId === "") {
    throw new ValidationError({
      message: "Projeto ativo não informado",
      action: "Selecione um projeto e tente novamente.",
    });
  }

  if (!isValidProjectId(projectId)) {
    throw new ValidationError({
      message: "Identificador de projeto inválido.",
      action:
        "Informe um id com até 30 caracteres usando letras, números, ponto, hífen ou sublinhado.",
    });
  }

  return projectId;
}

function withProject(path, projectId) {
  const separator = path.includes("?") ? "&" : "?";

  return `${path}${separator}project=${encodeURIComponent(
    requireProject(projectId),
  )}`;
}

function encodeQueryValue(value) {
  return encodeURIComponent(String(value ?? "")).replace(
    /%(40|3A|24|2C|3B)/gi,
    decodeURIComponent,
  );
}

function buildQueryString(params = {}) {
  return Object.entries(params ?? {})
    .filter(([, value]) => value !== undefined && value !== null)
    .map(
      ([key, value]) => `${encodeQueryValue(key)}=${encodeQueryValue(value)}`,
    )
    .join("&");
}

function withProjectBody(data, projectId) {
  return { ...data, project: requireProject(projectId) };
}

function buildProcessStage(acronym) {
  return {
    read: async ({ tokenProtheus, projectId }) => {
      return await handleSend(
        withProject(`wsrastreio/lista?sigla=${acronym}`, projectId),
        "GET",
        null,
        tokenProtheus,
      );
    },
    create: async ({ data, tokenProtheus, projectId }) => {
      return await handleSend(
        "wsrastreio/new",
        "POST",
        withProjectBody(data, projectId),
        tokenProtheus,
      );
    },
    find: async ({ params, tokenProtheus, projectId }) => {
      return await handleSend(
        withProject(
          `wsrastreio/id?spool=${encodeURIComponent(params)}`,
          projectId,
        ),
        "GET",
        null,
        tokenProtheus,
      );
    },
  };
}

function fetchWithTimeout(url, options = {}, timeout = 3000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  return fetch(url, {
    ...options,
    signal: controller.signal,
  }).finally(() => clearTimeout(id));
}

function isApplicationResponseError(error) {
  return (
    error instanceof UnauthorizedError ||
    error instanceof NotFoundError ||
    error instanceof InternalServerError ||
    error instanceof ValidationError ||
    error instanceof ServiceError
  );
}

async function handleSend(path, method, dataObject, token, options = {}) {
  const { retryOnFailure = true } = options;
  const baseURLs = getProtheusBaseURLs();
  const protheusStatusAPI = path === "status";

  if (!baseURLs.length) {
    throw new ServiceError({
      message:
        "Não foi possível conectar ao servidor Protheus. Entre em contato com suporte.",
      action:
        "Verifique se o serviço está disponível ou contate o suporte técnico.",
    });
  }

  let lastConnectionError = null;

  for (const baseURL of baseURLs) {
    try {
      return await retry(
        async (bail) => {
          return await fetchExternalAPI(baseURL, bail);
        },
        {
          retries: retryOnFailure ? (getIsTestEnvironment ? 1 : 2) : 0,
          minTimeout: getIsTestEnvironment ? 50 : 100,
          maxTimeout: getIsTestEnvironment ? 100 : 300,
        },
      );
    } catch (error) {
      if (isApplicationResponseError(error)) {
        throw error;
      }

      lastConnectionError = error;
      console.warn(
        `[PROTHEUS FAILOVER] Falha ao comunicar com ${baseURL}:`,
        error.message,
      );
    }
  }

  console.error("[PROTHEUS FINAL ERROR]", lastConnectionError?.message);

  throw new ServiceError({
    cause: lastConnectionError,
    message:
      "Não foi possível conectar ao servidor Protheus. Entre em contato com suporte.",
    action:
      "Verifique se o serviço está disponível ou contate o suporte técnico.",
  });

  async function fetchExternalAPI(baseURL, bail) {
    const normalizedPath = protheusStatusAPI ? "" : path;
    const requestTimeout = getIsTestEnvironment ? 1_000 : 3_000;
    const protheusTokenAPI = normalizedPath.startsWith("api/oauth2/v1/token");
    const loggedPath = String(normalizedPath).replace(
      /([?&]password=)[^&]*/gi,
      "$1***",
    );

    try {
      console.log(process.env.NODE_ENV);
      console.log(`[FETCH] Enviando requisição para ${baseURL}/${loggedPath}`);

      const response = await fetchWithTimeout(
        `${baseURL}/${normalizedPath}`,
        {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: dataObject ? JSON.stringify(dataObject) : null,
        },
        requestTimeout,
      );

      return await handlerResponse(
        response,
        protheusStatusAPI,
        protheusTokenAPI,
      );
    } catch (error) {
      if (isApplicationResponseError(error)) {
        bail(error);
        return;
      }

      console.log(`[RETRY] tentativa falhou (${baseURL})`);
      throw error;
    }
  }
}

async function handlerResponse(
  response,
  protheusStatusAPI,
  protheusTokenAPI = false,
) {
  try {
    if (response.status === STATUS_CODE.SERVICE_UNAVAILABLE) {
      throw new ServiceError({
        message:
          "Não foi possível conectar ao servidor Protheus. Entre em contato com suporte.",
      });
    }

    if (response.status === STATUS_CODE.BAD_REQUEST) {
      const body = await response.json?.().catch(() => null);

      if (protheusTokenAPI) {
        throw new UnauthorizedError({
          message: `PROTHEUS API => ${
            body?.MESSAGE ??
            body?.message ??
            body?.error_description ??
            body?.error ??
            "Credenciais inválidas."
          }`,
          action: "Verifique se os dados de login enviados estão corretos.",
        });
      }

      throw new ValidationError({
        message: `PROTHEUS API => ${body?.MESSAGE ?? "Requisição inválida."}`,
        action: "Verifique se o projeto informado é válido.",
      });
    }

    if (response.status === STATUS_CODE.NOT_ALLOWED) {
      return { OBJECTS: [] };
    }

    if (response.status === STATUS_CODE.NOT_FOUND) {
      const body = await response.json?.().catch(() => null);
      throw new NotFoundError({
        message: `PROTHEUS API => ${body?.MESSAGE ?? "Registro não encontrado."}`,
        action: "Verifique se os dados enviados estão corretos ou cadastrado.",
      });
    }

    if (
      response.status !== STATUS_CODE.UNAUTHORIZED &&
      response.status !== STATUS_CODE.SUCCESS &&
      response.status !== STATUS_CODE.CREATE
    ) {
      throw new NotFoundError({
        message:
          "Ocorreu error interno na API Protheus. Entre em contato com suporte.",
        action: "Contate suporte tecnico.",
      });
    }
    if (response.status === STATUS_CODE.SUCCESS && protheusStatusAPI) {
      const responseBodyDefault = {
        status_code: Number(response?.status),
        message: "Status comunicação realizado com api externa.",
      };

      return responseBodyDefault;
    }

    const responseBody = await response?.json();

    if (
      Number(responseBody?.STATUS_CODE) === STATUS_CODE.UNAUTHORIZED ||
      Number(responseBody?.CODE) === STATUS_CODE.UNAUTHORIZED ||
      Number(responseBody?.code) === STATUS_CODE.UNAUTHORIZED
    ) {
      throw new UnauthorizedError({
        message: `PROTHEUS API => ${
          responseBody?.MESSAGE ?? responseBody?.message ?? "invalid_grant"
        }`,
        action: "Verifique se os dados de login enviados estão corretos.",
      });
    }

    if (Number(responseBody?.STATUS_CODE) === STATUS_CODE.BAD_REQUEST) {
      throw new ValidationError({
        message: `PROTHEUS API => ${responseBody?.MESSAGE}`,
        action: "Verifique se o projeto informado é válido.",
      });
    }

    if (Number(responseBody?.STATUS_CODE) === STATUS_CODE.NOT_FOUND) {
      throw new NotFoundError({
        message: `PROTHEUS API => ${responseBody?.MESSAGE}`,
        action: "Verifique se os dados enviados estão corretos ou cadastrado.",
      });
    }

    if (
      Number(responseBody?.STATUS_CODE) === STATUS_CODE.SERVER_ERROR ||
      Number(responseBody?.CODE) === STATUS_CODE.SERVER_ERROR
    ) {
      throw new InternalServerError({
        message: `PROTHEUS API => ${responseBody?.MESSAGE}`,
        action:
          "Ocorreu erro no servidor de API do Protheus, entre contato suporte.",
      });
    }

    //FOI RECOMENDADO RETORNO DE UM ARRAY VAZIO,
    //mas equipe interna definiu esse retorno JSON de ERROR
    if (Number(responseBody?.STATUS_CODE) === STATUS_CODE.NOT_ALLOWED) {
      return { OBJECTS: [] };
    }

    return responseBody;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new NotFoundError({
        message: `PROTHEUS API => ${response?.message}`,
        action: "Error no retorno dados API Protheus.",
      });
    }

    if (error instanceof UnauthorizedError) {
      throw new UnauthorizedError({
        message: error?.message,
        action: error?.action,
      });
    }

    if (error instanceof NotFoundError) {
      throw new NotFoundError({
        message: error?.message,
        action: error?.action,
      });
    }

    if (error instanceof InternalServerError) {
      throw new InternalServerError({
        message: error?.message,
        action: error?.action,
      });
    }

    throw error;
  }
}

const execute = {
  status: {
    get: async () => {
      return await handleSend("status", "GET", null, null);
    },
  },
  session: {
    create: async ({ data }) => {
      const queryString = buildQueryString(data);
      return await handleSend(
        queryString
          ? `api/oauth2/v1/token?${queryString}`
          : "api/oauth2/v1/token",
        "POST",
        null,
        null,
      );
    },
  },
  register: {
    create: async ({ data, tokenProtheus }) => {
      return await handleSend("wsrastreio", "POST", data, tokenProtheus);
    },
  },
  boilermaking: buildProcessStage(PROCESS_FLOW.route.boilermaking.acronym),
  component: {
    find: async ({ params, tokenProtheus, projectId }) => {
      return await handleSend(
        withProject(
          `wsrastreio/product?ccodpro=${encodeURIComponent(params)}`,
          projectId,
        ),
        "GET",
        null,
        tokenProtheus,
      );
    },
  },
  coating: buildProcessStage(PROCESS_FLOW.route.coating.acronym),
  painting: buildProcessStage(PROCESS_FLOW.route.painting.acronym),
  project: {
    list: async ({ tokenProtheus }) => {
      return await handleSend(
        PROJECT_PATH,
        "GET",
        null,
        tokenProtheus,
        NO_RETRY,
      );
    },
  },
  supplier: {
    read: async ({ tokenProtheus, params }) => {
      return await handleSend(
        `wsrastreio/list_fornec?process=${params}`,
        "GET",
        null,
        tokenProtheus,
      );
    },
  },
  transfer: {
    process: {
      read: async ({ tokenProtheus, params, projectId }) => {
        return await handleSend(
          withProject(`wsrastreio/transfer?process=${params}`, projectId),
          "GET",
          null,
          tokenProtheus,
        );
      },
      create: async ({ data, tokenProtheus, projectId }) => {
        return await handleSend(
          `wsrastreio/transfer`,
          "POST",
          withProjectBody(data, projectId),
          tokenProtheus,
        );
      },
    },
    component: {
      read: async ({ tokenProtheus, projectId }) => {
        return await handleSend(
          withProject(`wsrastreio/componente?process=CA`, projectId),
          "GET",
          null,
          tokenProtheus,
        );
      },
      create: async ({ data, tokenProtheus, projectId }) => {
        return await handleSend(
          `wsrastreio/componente`,
          "POST",
          withProjectBody(data, projectId),
          tokenProtheus,
        );
      },
    },
  },
};

const apiProtheus = {
  execute,
};

export default apiProtheus;
