import apiProtheus from "infra/provider/api-protheus";
import { STATUS_CODE } from "types/status-code";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";
import { buildSession } from "tests/helpers/domain-fixtures";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: { execute: { component: { find: jest.fn() } } },
}));

jest.spyOn(console, "error").mockImplementation(() => {});

const PROJECT_ID = "PRJ-2026-0414";

const { session } = setupTest({
  models: { "models/session": ["findOneValidByToken"] },
  spy: ["controller.setSessionCookie"],
});

const mockSession = buildSession();

async function getComponent(code, projectId) {
  const handler = require("pages/api/v1/component/[code]").default;
  const request = createRequest({
    method: "GET",
    url: `/api/v1/component/${code}`,
    query: { code, ...(projectId === undefined ? {} : { projectId }) },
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
  test("repassa projectId ao Protheus e retorna o projeto em data[0].project", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      PROJECT: { COD: PROJECT_ID, NOME: "Adutora Norte" },
      CODIGO: "FLW21224113Z211",
      DESCRICAO: "Flange solto",
      MESSAGE: "Produto cadastrado",
    });

    const { response, body } = await getComponent(
      "FLW21224113Z211",
      PROJECT_ID,
    );

    expect(apiProtheus.execute.component.find).toHaveBeenCalledWith({
      tokenProtheus: mockSession.token_protheus,
      params: "FLW21224113Z211",
      projectId: PROJECT_ID,
    });
    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body.data[0]).toEqual({
      codigo: "FLW21224113Z211",
      descricao: "Flange solto",
      project: { id: PROJECT_ID, name: "Adutora Norte" },
    });
  });

  test("resposta sem PROJECT retorna project null", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      CODIGO: "FLW1",
      DESCRICAO: "Flange",
    });

    const { response, body } = await getComponent("FLW1", PROJECT_ID);

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body.data[0].project).toBeNull();
  });

  test.each([
    ["ausente", undefined, "Projeto ativo não informado"],
    ["inválido", "a b/c", "Identificador de projeto inválido."],
  ])(
    "projectId %s retorna 400 sem chamar o Protheus",
    async (_, projectId, message) => {
      const { response, body } = await getComponent("FLW1", projectId);

      expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);
      expect(body.name).toBe("ValidationError");
      expect(body.message).toBe(message);
      expect(apiProtheus.execute.component.find).not.toHaveBeenCalled();
    },
  );
});
