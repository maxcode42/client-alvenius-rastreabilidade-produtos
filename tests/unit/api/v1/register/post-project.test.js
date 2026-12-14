import apiProtheus from "infra/provider/api-protheus";
import { STATUS_CODE } from "types/status-code";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";
import { buildSession } from "tests/helpers/domain-fixtures";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: { execute: { register: { create: jest.fn() } } },
}));

const PATH_URL = "/api/v1/register";
const PROJECT_ID = "PRJ-2026-0414";

jest.spyOn(console, "error").mockImplementation(() => {});

const { session } = setupTest({
  models: { "models/session": ["findOneValidByToken"] },
  spy: ["controller.setSessionCookie"],
});

const mockSession = buildSession();

const registerBody = {
  spool: { codigo: "SP041500345003", descricao: "Carretel" },
  itens: [],
};

async function postRegister(body) {
  const handler = require("pages/api/v1/register").default;
  const request = createRequest({
    method: "POST",
    url: PATH_URL,
    body,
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

describe("POST '/api/v1/register' com projeto (controller unit)", () => {
  test("com projectId envia PROJECT_COD ao Protheus e retorna 201", async () => {
    apiProtheus.execute.register.create.mockResolvedValue({
      STATUS_CODE: STATUS_CODE.CREATE,
      MESSAGE: "Registro importado com sucesso",
    });

    const { response, body } = await postRegister({
      ...registerBody,
      projectId: PROJECT_ID,
    });

    expect(response.status).toBe(STATUS_CODE.CREATE);
    expect(body).toEqual({
      status_code: STATUS_CODE.CREATE,
      message: "Registro importado com sucesso",
    });
    const { data, tokenProtheus } =
      apiProtheus.execute.register.create.mock.calls[0][0];
    expect(tokenProtheus).toBe(mockSession.token_protheus);
    expect(data.QrCode.PROJECT_COD).toBe(PROJECT_ID);
  });

  test.each([
    ["ausente", undefined, "Projeto ativo não informado"],
    ["vazio", "", "Projeto ativo não informado"],
    ["inválido", "PRJ 2026", "Identificador de projeto inválido."],
  ])(
    "projectId %s retorna 400 sem chamar o Protheus (R1)",
    async (_, projectId, message) => {
      const { response, body } = await postRegister({
        ...registerBody,
        projectId,
      });

      expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);
      expect(body.name).toBe("ValidationError");
      expect(body.message).toBe(message);
      expect(apiProtheus.execute.register.create).not.toHaveBeenCalled();
    },
  );
});
