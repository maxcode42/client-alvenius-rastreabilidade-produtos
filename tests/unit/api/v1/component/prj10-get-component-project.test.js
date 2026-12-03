import { v4 as uuidv4 } from "uuid";

import apiProtheus from "infra/provider/api-protheus";
import { STATUS_CODE } from "types/status-code";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: { execute: { component: { find: jest.fn() } } },
}));

jest.spyOn(console, "error").mockImplementation(() => {});

const { session } = setupTest({
  models: { "models/session": ["findOneValidByToken"] },
  spy: ["controller.setSessionCookie"],
});

const mockSession = { id: uuidv4(), token: uuidv4(), token_protheus: uuidv4() };

async function getComponent(code) {
  const handler = require("pages/api/v1/component/[code]").default;
  const request = createRequest({
    method: "GET",
    url: `/api/v1/component/${code}`,
    query: { code },
    headers: { Cookie: `${process.env.COOKIE_NAME}=${mockSession.token}` },
  });
  const response = createHttpMock();

  await response.execute(handler, request);

  return { response, body: await response.json() };
}

beforeEach(() => {
  jest.clearAllMocks();
  session.findOneValidByToken.mockResolvedValue(mockSession);
});

describe("PRJ-10 | GET '/api/v1/component/[code]' com projeto", () => {
  test("retorna o projeto do componente em data[0].project", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      codigo: "FLW21224113Z211",
      descricao: "Flange solto",
      projeto: { id: "PRJ-2026-0414", nome: "Adutora Norte" },
    });

    const { response, body } = await getComponent("FLW21224113Z211");

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body.data[0].project).toEqual({
      id: "PRJ-2026-0414",
      name: "Adutora Norte",
    });
  });

  test("componente sem projeto retorna project null", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      codigo: "FLW1",
      descricao: "Flange",
    });

    const { response, body } = await getComponent("FLW1");

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body.data[0].project).toBeNull();
  });
});
