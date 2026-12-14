import { ServiceError, UnauthorizedError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";
import { STATUS_CODE } from "types/status-code";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";
import { buildSession } from "tests/helpers/domain-fixtures";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: {
    execute: {
      project: { list: jest.fn() },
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

const mockSession = buildSession();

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
};

beforeEach(() => {
  jest.clearAllMocks();
  session.findOneValidByToken.mockResolvedValue(mockSession);
});

describe("GET '/api/v1/project' (controller unit)", () => {
  test("com sessão válida retorna data e total", async () => {
    apiProtheus.execute.project.list.mockResolvedValue({
      OBJECTS: [{ ID: PROJECT_ID, NOME: "Adutora", QTDSPOOL: 10 }],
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
    apiProtheus.execute.project.list.mockResolvedValue({ OBJECTS: [] });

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

describe("GET '/api/v1/project/[id]' (rota removida)", () => {
  test("handler não existe mais", () => {
    expect(() => require("pages/api/v1/project/[id]")).toThrow();
    expect(() => require("pages/api/v1/project/[id]/items")).toThrow();
  });
});
