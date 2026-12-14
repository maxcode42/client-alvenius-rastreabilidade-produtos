import {
  dispatchUnauthorized,
  dispatchServiceUnavailable,
} from "auth/auth-events";
import { PROCESS_FLOW } from "types/process-flow";
import { STATUS_CODE } from "types/status-code";

function withProjectId(data, projectId) {
  return projectId ? { ...data, projectId } : data;
}

function withProjectQuery(path, projectId) {
  return projectId
    ? `${path}?projectId=${encodeURIComponent(projectId)}`
    : path;
}

async function handleSend(path, method, dataObject, extraHeaders) {
  const headers = extraHeaders
    ? { "Content-Type": "application/json", ...extraHeaders }
    : { "Content-Type": "application/json" };

  const response = await fetch(`/api/v1/${path}`, {
    method,
    headers,
    body: dataObject ? JSON.stringify(dataObject) : null,
  });

  const responseBody = await handlerResponse(response);

  return responseBody;
}

async function handlerResponse(response) {
  let responseBody = {};

  try {
    responseBody = await response.json();
  } catch {
    responseBody = {};
  }

  if (response.status === STATUS_CODE.UNAUTHORIZED) {
    dispatchUnauthorized();
  }

  if (response.status === STATUS_CODE.SERVICE_UNAVAILABLE) {
    dispatchServiceUnavailable(responseBody);
  }

  return responseBody;
}

const execute = {
  session: {
    create: async ({ data }) => {
      return await handleSend("sessions", "POST", data);
    },
    delete: async ({ silent = false } = {}) => {
      return await handleSend(
        "sessions",
        "DELETE",
        null,
        silent ? { "x-session-check": "1" } : undefined,
      );
    },
  },
  user: {
    read: async ({ silent = false } = {}) => {
      return await handleSend(
        "user",
        "GET",
        null,
        silent ? { "x-session-check": "1" } : undefined,
      );
    },
  },
  register: {
    create: async ({ data, projectId }) => {
      return await handleSend(
        PROCESS_FLOW.route.register.name,
        "POST",
        withProjectId(data, projectId),
      );
    },
  },
  boilermaking: {
    read: async ({ projectId } = {}) => {
      return await handleSend(
        withProjectQuery(PROCESS_FLOW.route.boilermaking.name, projectId),
        "GET",
        null,
      );
    },
    create: async ({ data, projectId }) => {
      return await handleSend(
        PROCESS_FLOW.route.boilermaking.name,
        "POST",
        withProjectId(data, projectId),
      );
    },
    find: async ({ params, projectId }) => {
      return await handleSend(
        withProjectQuery(
          `${PROCESS_FLOW.route.boilermaking.name}/${params}`,
          projectId,
        ),
        "GET",
        null,
      );
    },
  },
  component: {
    find: async ({ params, projectId }) => {
      return await handleSend(
        withProjectQuery(`${"component"}/${params}`, projectId),
        "GET",
        null,
      );
    },
  },
  coating: {
    read: async ({ projectId } = {}) => {
      return await handleSend(
        withProjectQuery(PROCESS_FLOW.route.coating.name, projectId),
        "GET",
        null,
      );
    },
    create: async ({ data, projectId }) => {
      return await handleSend(
        PROCESS_FLOW.route.coating.name,
        "POST",
        withProjectId(data, projectId),
      );
    },
    find: async ({ params, projectId }) => {
      return await handleSend(
        withProjectQuery(
          `${PROCESS_FLOW.route.coating.name}/${params}`,
          projectId,
        ),
        "GET",
        null,
      );
    },
  },
  painting: {
    read: async ({ projectId } = {}) => {
      return await handleSend(
        withProjectQuery(PROCESS_FLOW.route.painting.name, projectId),
        "GET",
        null,
      );
    },
    create: async ({ data, projectId }) => {
      return await handleSend(
        PROCESS_FLOW.route.painting.name,
        "POST",
        withProjectId(data, projectId),
      );
    },
    find: async ({ params, projectId }) => {
      return await handleSend(
        withProjectQuery(
          `${PROCESS_FLOW.route.painting.name}/${params}`,
          projectId,
        ),
        "GET",
        null,
      );
    },
  },
  project: {
    read: async () => {
      return await handleSend("project", "GET", null);
    },
  },
  supplier: {
    read: async (params) => {
      // return await handleSend(`${PROCESS_FLOW.route.supplier.name}/${params}`, "GET", null);
      return await handleSend(
        `${PROCESS_FLOW.route.supplier.name}/${params}`,
        "GET",
        null,
      );
    },
  },
  transfer: {
    process: {
      read: async (params, projectId) => {
        return await handleSend(
          withProjectQuery(
            `${PROCESS_FLOW.route.transfer.name}/process/${params}`,
            projectId,
          ),
          "GET",
          null,
        );
      },
      create: async ({ data, params, projectId }) => {
        return await handleSend(
          `${PROCESS_FLOW.route.transfer.name}/process/${params}`,
          "POST",
          withProjectId(data, projectId),
        );
      },
      // find: async ({ params }) => {
      //   return await handleSend(
      //     `${PROCESS_FLOW.route.transfer.name}/${params}`,
      //     "GET",
      //     null,
      //   );
      // },
    },
    component: {
      read: async ({ projectId } = {}) => {
        return await handleSend(
          withProjectQuery(
            `${PROCESS_FLOW.route.transfer.name}/${PROCESS_FLOW.route.component.name}`,
            projectId,
          ),
          "GET",
          null,
        );
      },
      create: async ({ data, projectId }) => {
        return await handleSend(
          `${PROCESS_FLOW.route.transfer.name}/${PROCESS_FLOW.route.component.name}`,
          "POST",
          withProjectId(data, projectId),
        );
      },
      // find: async ({ params }) => {
      //   return await handleSend(
      //     `transfer/${PROCESS_FLOW.route.component.name}/${params}`,
      //     "GET",
      //     null,
      //   );
      // },
    },
  },
};

const api = {
  execute,
};

export default api;
