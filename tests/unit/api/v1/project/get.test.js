import { v4 as uuidv4 } from "uuid";

import { NotFoundError, ServiceError, UnauthorizedError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";
import { STATUS_CODE } from "types/status-code";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: {
    execute: {
      project: { list: jest.fn(), find: jest.fn(), items: jest.fn() },
    },
  },
}));

const COOKIE_NAME = process.env.COOKIE_NAME;
const PROJECT_ID = "PRJ-2026-0414";

jest.spyOn(console, "error").mockImplementation(() => {});

const { session } = setupTest({
  models: { "models/session": ["findOneValidByToken"] },
  spy: ["controller.setSessionCookie"],
});

const mockSession = { id: uuidv4(), token: uuidv4(), token_protheus: uuidv4() };

async function callRoute(handlerPath, { path, query } = {}) {
  const handler = require(handlerPath).default;
  const request = createRequest({
    method: "GET",
    path,
    query,
    headers: { Cookie: `${COOKIE_NAME}=${mockSession.token}` },
  });
  const response = createHttpMock();

  await response.execute(handler, request);

  return { response, body: await response.json() };
}

const ROUTES = {
  list: { handler: "pages/api/v1/project", path: "/api/v1/project" },
  find: {
    handler: "pages/api/v1/project/[id]",
    path: `/api/v1/project/${PROJECT_ID}`,
    provider: "find",
  },
  items: {
    handler: "pages/api/v1/project/[id]/items",
    path: `/api/v1/project/${PROJECT_ID}/items`,
    provider: "items",
  },
};

beforeEach(() => {
  jest.clearAllMocks();
  session.findOneValidByToken.mockResolvedValue(mockSession);
});

describe("GET '/api/v1/project' (controller unit)", () => {
  test("com sessão válida retorna data e total", async () => {
    apiProtheus.execute.project.list.mockResolvedValue({
      objects: [{ ID: PROJECT_ID, NOME: "Adutora", QTDSPOOL: 10 }],
    });

    const { response, body } = await callRoute(ROUTES.list.handler, {
      path: ROUTES.list.path,
    });

    expect(apiProtheus.execute.project.list).toHaveBeenCalledWith({
      tokenProtheus: mockSession.token_protheus,
    });
    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body.total).toBe(1);
    expect(body.data[0]).toMatchObject({ id: PROJECT_ID, name: "Adutora" });
    expect(response.getHeader("Cache-control")).toBe(
      "no-store, no-cache, max-age=0, must-revalidate",
    );
  });

  test("sem projetos retorna lista vazia", async () => {
    apiProtheus.execute.project.list.mockResolvedValue({ objects: [] });

    const { response, body } = await callRoute(ROUTES.list.handler, {
      path: ROUTES.list.path,
    });

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body).toEqual({ data: [], total: 0 });
  });

  test("sem sessão retorna 401 sem chamar o Protheus", async () => {
    session.findOneValidByToken.mockRejectedValue(new UnauthorizedError({}));

    const { response, body } = await callRoute(ROUTES.list.handler, {
      path: ROUTES.list.path,
    });

    expect(response.status).toBe(STATUS_CODE.UNAUTHORIZED);
    expect(body.name).toBe("UnauthorizedError");
    expect(apiProtheus.execute.project.list).not.toHaveBeenCalled();
  });

  test("Protheus indisponível retorna 503", async () => {
    apiProtheus.execute.project.list.mockRejectedValue(new ServiceError({}));

    const { response, body } = await callRoute(ROUTES.list.handler, {
      path: ROUTES.list.path,
    });

    expect(response.status).toBe(STATUS_CODE.SERVICE_UNAVAILABLE);
    expect(body.name).toBe("ServiceError");
  });
});

describe.each([
  ["GET '/api/v1/project/[id]'", ROUTES.find],
  ["GET '/api/v1/project/[id]/items'", ROUTES.items],
])("%s (controller unit)", (_, route) => {
  const providerCall = () => apiProtheus.execute.project[route.provider];

  test("com id válido consulta o Protheus pelo id", async () => {
    providerCall().mockResolvedValue({
      objects: [{ ID: PROJECT_ID, NOME: "Adutora", PROJETO: PROJECT_ID }],
    });

    const { response, body } = await callRoute(route.handler, {
      path: route.path,
      query: { id: PROJECT_ID },
    });

    expect(providerCall()).toHaveBeenCalledWith({
      tokenProtheus: mockSession.token_protheus,
      params: PROJECT_ID,
    });
    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body.data).toHaveLength(1);
  });

  test("sem sessão retorna 401 sem chamar o Protheus", async () => {
    session.findOneValidByToken.mockRejectedValue(new UnauthorizedError({}));

    const { response } = await callRoute(route.handler, {
      path: route.path,
      query: { id: PROJECT_ID },
    });

    expect(response.status).toBe(STATUS_CODE.UNAUTHORIZED);
    expect(providerCall()).not.toHaveBeenCalled();
  });

  test.each([
    ["com espaço", "PRJ 1"],
    ["com barra", "PRJ/1"],
    ["com interrogação", "PRJ?1"],
    ["com acento", "PRJ-ção"],
    ["com 31 caracteres", "x".repeat(31)],
  ])("id inválido %s retorna 400 sem chamar o Protheus", async (_, id) => {
    const { response, body } = await callRoute(route.handler, {
      path: route.path,
      query: { id },
    });

    expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);
    expect(body.name).toBe("ValidationError");
    expect(providerCall()).not.toHaveBeenCalled();
  });

  test("id inexistente retorna 404", async () => {
    providerCall().mockRejectedValue(new NotFoundError({}));

    const { response, body } = await callRoute(route.handler, {
      path: route.path,
      query: { id: PROJECT_ID },
    });

    expect(response.status).toBe(STATUS_CODE.NOT_FOUND);
    expect(body.name).toBe("NotFoundError");
  });

  test("Protheus indisponível retorna 503", async () => {
    providerCall().mockRejectedValue(new ServiceError({}));

    const { response, body } = await callRoute(route.handler, {
      path: route.path,
      query: { id: PROJECT_ID },
    });

    expect(response.status).toBe(STATUS_CODE.SERVICE_UNAVAILABLE);
    expect(body.name).toBe("ServiceError");
  });
});

describe("GET '/api/v1/project/[id]/items' (contadores)", () => {
  test("retorna itens do projeto com counters", async () => {
    apiProtheus.execute.project.items.mockResolvedValue({
      objects: [
        { CODIGO: "SP1", DTFIM: "", PROJETO: PROJECT_ID },
        { CODIGO: "SP2", DTFIM: "20261001", PROJETO: PROJECT_ID },
      ],
    });

    const { body } = await callRoute(ROUTES.items.handler, {
      path: ROUTES.items.path,
      query: { id: PROJECT_ID },
    });

    expect(body.counters).toEqual({ inTransit: 1, completed: 1, total: 2 });
  });

  test("sem itens (405) retorna data vazio e contadores zerados", async () => {
    apiProtheus.execute.project.items.mockResolvedValue({ objects: [] });

    const { response, body } = await callRoute(ROUTES.items.handler, {
      path: ROUTES.items.path,
      query: { id: PROJECT_ID },
    });

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body).toEqual({
      data: [],
      counters: { inTransit: 0, completed: 0, total: 0 },
    });
  });
});
