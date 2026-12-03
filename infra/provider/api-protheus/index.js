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

const getIsTestEnvironment = isTestEnvironment();

const PROJECT_PATH = "wsrastreio/project";
const NO_RETRY = { retryOnFailure: false };

function withProject(path, projectId) {
  return projectId ? `${path}&projeto=${encodeURIComponent(projectId)}` : path;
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

    try {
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

      return await handlerResponse(response, protheusStatusAPI);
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

async function handlerResponse(response, protheusStatusAPI) {
  try {
    if (response.status === STATUS_CODE.SERVICE_UNAVAILABLE) {
      throw new ServiceError({
        message:
          "Não foi possível conectar ao servidor Protheus. Entre em contato com suporte.",
      });
    }

    if (response.status === STATUS_CODE.BAD_REQUEST) {
      const body = await response.json?.().catch(() => null);
      throw new ValidationError({
        message: `PROTHEUS API => ${body?.message ?? "Requisição inválida."}`,
        action: "Verifique se o projeto informado é válido.",
      });
    }

    if (response.status === STATUS_CODE.NOT_ALLOWED) {
      return { objects: [] };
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

    if (Number(responseBody?.status_code) === STATUS_CODE.UNAUTHORIZED) {
      throw new UnauthorizedError({
        message: `PROTHEUS API => ${responseBody?.message}`,
        action: "Verifique se os dados de login enviados estão corretos.",
      });
    }

    if (Number(responseBody?.status_code) === STATUS_CODE.BAD_REQUEST) {
      throw new ValidationError({
        message: `PROTHEUS API => ${responseBody?.message}`,
        action: "Verifique se o projeto informado é válido.",
      });
    }

    if (Number(responseBody?.status_code) === STATUS_CODE.NOT_FOUND) {
      throw new NotFoundError({
        message: `PROTHEUS API => ${responseBody?.message}`,
        action: "Verifique se os dados enviados estão corretos ou cadastrado.",
      });
    }

    if (
      Number(responseBody?.status_code) === STATUS_CODE.SERVER_ERROR ||
      Number(responseBody?.code) === STATUS_CODE.SERVER_ERROR
    ) {
      throw new InternalServerError({
        message: `PROTHEUS API => ${responseBody?.message}`,
        action:
          "Ocorreu erro no servidor de API do Protheus, entre contato suporte.",
      });
    }

    //FOI RECOMENDADO RETORNO DE UM ARRAY VAZIO,
    //mas equipe interna definiu esse retorno JSON de ERROR
    if (Number(responseBody?.status_code) === STATUS_CODE.NOT_ALLOWED) {
      return { objects: [] };
    }

    if (Number(responseBody?.status_code) === STATUS_CODE.CREATE) {
      const responseBodyDefault = {
        status_code: Number(responseBody?.status_code),
        message: responseBody?.message,
      };

      return responseBodyDefault;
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
      const params = new URLSearchParams(data);
      return await handleSend(
        `api/oauth2/v1/token?${params}`,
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
  boilermaking: {
    read: async ({ tokenProtheus }) => {
      return await handleSend(
        `wsrastreio/lista?sigla=${PROCESS_FLOW.route.boilermaking.acronym}`,
        "GET",
        null,
        tokenProtheus,
      );
    },
    create: async ({ data, tokenProtheus }) => {
      return await handleSend("wsrastreio/new", "POST", data, tokenProtheus);
    },
    find: async ({ params, tokenProtheus }) => {
      return await handleSend(
        `wsrastreio/id?spool=${params}`,
        "GET",
        null,
        tokenProtheus,
      );
    },
  },
  component: {
    find: async ({ params, tokenProtheus }) => {
      return await handleSend(
        `wsrastreio/product?ccodpro=${params}`,
        "GET",
        null,
        tokenProtheus,
      );
    },
  },
  coating: {
    read: async ({ tokenProtheus }) => {
      return await handleSend(
        // `wsrastreio/process?${PROCESS_FLOW.route.coating.acronym}`,
        `wsrastreio/lista?sigla=${PROCESS_FLOW.route.coating.acronym}`,

        "GET",
        null,
        tokenProtheus,
      );
    },
    create: async ({ data, tokenProtheus }) => {
      return await handleSend("wsrastreio/new", "POST", data, tokenProtheus);
    },
    find: async ({ params, tokenProtheus }) => {
      return await handleSend(
        `wsrastreio/id?spool=${params}`,
        "GET",
        null,
        tokenProtheus,
      );
    },
  },
  painting: {
    read: async ({ tokenProtheus }) => {
      return await handleSend(
        // `wsrastreio/process?${PROCESS_FLOW.route.painting.acronym}`,
        `wsrastreio/lista?sigla=${PROCESS_FLOW.route.painting.acronym}`,
        "GET",
        null,
        tokenProtheus,
      );
    },
    create: async ({ data, tokenProtheus }) => {
      return await handleSend("wsrastreio/new", "POST", data, tokenProtheus);
    },
    find: async ({ params, tokenProtheus }) => {
      return await handleSend(
        `wsrastreio/id?spool=${params}`,
        "GET",
        null,
        tokenProtheus,
      );
    },
  },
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
    find: async ({ tokenProtheus, params, projectId }) => {
      return await handleSend(
        `${PROJECT_PATH}?id=${encodeURIComponent(projectId ?? params)}`,
        "GET",
        null,
        tokenProtheus,
        NO_RETRY,
      );
    },
    items: async ({ tokenProtheus, params, projectId }) => {
      return await handleSend(
        `${PROJECT_PATH}/items?id=${encodeURIComponent(projectId ?? params)}`,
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
      create: async ({ data, tokenProtheus }) => {
        return await handleSend(
          `wsrastreio/transfer`,
          "POST",
          data,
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
      create: async ({ data, tokenProtheus }) => {
        return await handleSend(
          `wsrastreio/componente`,
          "POST",
          data,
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
