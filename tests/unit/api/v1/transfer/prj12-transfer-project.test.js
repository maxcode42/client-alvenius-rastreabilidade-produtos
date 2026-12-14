import apiProtheus from "infra/provider/api-protheus";
import { STATUS_CODE } from "types/status-code";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";
import { buildSession, buildRawTransfer } from "tests/helpers/domain-fixtures";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: {
    execute: {
      transfer: {
        process: { read: jest.fn(), create: jest.fn() },
        component: { read: jest.fn(), create: jest.fn() },
      },
    },
  },
}));

jest.spyOn(console, "error").mockImplementation(() => {});

const PROJECT_ID = "PRJ-2026-0414";
const OTHER_ID = "PRJ-2026-0427";
const STATUS_LIST = [
  { SIGLA: "SC", ORDEM: 1, STATUS: "Aguardando SC" },
  { SIGLA: "NF", ORDEM: 2, STATUS: "Aguardando NF" },
];

const { session } = setupTest({
  models: { "models/session": ["findOneValidByToken"] },
  spy: ["controller.setSessionCookie"],
});

const mockSession = buildSession();

async function call(handlerPath, { method = "GET", query, body } = {}) {
  const handler = require(handlerPath).default;
  const request = createRequest({
    method,
    url: "/api/v1/transfer",
    query,
    body,
    headers: { Cookie: `${process.env.COOKIE_NAME}=${mockSession.token}` },
  });
  const response = createHttpMock();

  await response.execute(handler, request);

  return { response, body: await response.json() };
}

const PROCESS = "pages/api/v1/transfer/process/[params]";
const COMPONENT = "pages/api/v1/transfer/component";

beforeEach(() => {
  jest.clearAllMocks();
  session.findOneValidByToken.mockResolvedValue(mockSession);
});

describe("PRJ-12 | GET transfer/process/[params] por projeto", () => {
  test("repassa projectId ao Protheus e retorna os itens do projeto sem filtrar, com counters", async () => {
    apiProtheus.execute.transfer.process.read.mockResolvedValue({
      STATUS_LIST,
      PROJECT: { COD: PROJECT_ID, NOME: "Nome" },
      OBJECTS: [
        buildRawTransfer("T1", PROJECT_ID),
        buildRawTransfer("T2", PROJECT_ID, "NF"),
      ],
    });

    const { response, body } = await call(PROCESS, {
      query: { params: "CA", projectId: PROJECT_ID },
    });

    expect(apiProtheus.execute.transfer.process.read).toHaveBeenCalledWith({
      tokenProtheus: mockSession.token_protheus,
      params: "CA",
      projectId: PROJECT_ID,
    });
    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(body.results.map((item) => item.code)).toEqual(["T1", "T2"]);
    expect(body.counters).toEqual({ inTransit: 1, completed: 1, total: 2 });
    expect(body.results[0].project).toEqual({ id: PROJECT_ID, name: "Nome" });
  });

  test("projectId inválido retorna 400 sem chamar o Protheus", async () => {
    const { response, body } = await call(PROCESS, {
      query: { params: "CA", projectId: "a b/c" },
    });

    expect(response.status).toBe(400);
    expect(body.name).toBe("ValidationError");
    expect(body.message).toBe("Identificador de projeto inválido.");
    expect(apiProtheus.execute.transfer.process.read).not.toHaveBeenCalled();
  });

  test("sem projectId retorna 400 'Projeto ativo não informado'", async () => {
    const { response, body } = await call(PROCESS, {
      query: { params: "CA" },
    });

    expect(response.status).toBe(400);
    expect(body.message).toBe("Projeto ativo não informado");
    expect(apiProtheus.execute.transfer.process.read).not.toHaveBeenCalled();
  });

  test("PROJECT divergente do solicitado retorna 500", async () => {
    apiProtheus.execute.transfer.process.read.mockResolvedValue({
      STATUS_LIST,
      PROJECT: { COD: OTHER_ID, NOME: "Outro" },
      OBJECTS: [],
    });

    const { response } = await call(PROCESS, {
      query: { params: "CA", projectId: PROJECT_ID },
    });

    expect(response.status).toBe(STATUS_CODE.SERVER_ERROR);
  });
});

describe("PRJ-12 | POST transfer/process/[params] por projeto", () => {
  const input = {
    spools: ["SP1"],
    supplier_origin: "1",
    supplier_destination: "2",
    process: "CA",
    third: "S",
  };

  test("repassa projectId ao provider (que envia project no corpo)", async () => {
    apiProtheus.execute.transfer.process.create.mockResolvedValue({
      STATUS_CODE: 201,
      MESSAGE: "Registro importado com sucesso",
    });

    const { response, body } = await call(PROCESS, {
      method: "POST",
      query: { params: "CA" },
      body: { ...input, projectId: PROJECT_ID },
    });

    const call0 = apiProtheus.execute.transfer.process.create.mock.calls[0][0];

    expect(call0.projectId).toBe(PROJECT_ID);
    expect(call0.data).not.toHaveProperty("projeto");
    expect(response.status).toBe(STATUS_CODE.CREATE);
    expect(body).toEqual({
      status_code: 201,
      message: "Registro importado com sucesso",
    });
  });

  test("sem projectId retorna 400 sem chamar o Protheus (R1)", async () => {
    const { response, body } = await call(PROCESS, {
      method: "POST",
      query: { params: "CA" },
      body: input,
    });

    expect(response.status).toBe(400);
    expect(body.name).toBe("ValidationError");
    expect(apiProtheus.execute.transfer.process.create).not.toHaveBeenCalled();
  });
});

describe("PRJ-12 | transfer/component por projeto", () => {
  test("GET repassa projectId e retorna os itens do projeto com counters", async () => {
    apiProtheus.execute.transfer.component.read.mockResolvedValue({
      STATUS_LIST,
      PROJECT: { COD: PROJECT_ID, NOME: "Nome" },
      OBJECTS: [buildRawTransfer("C1", PROJECT_ID)],
    });

    const { body } = await call(COMPONENT, {
      query: { projectId: PROJECT_ID },
    });

    expect(apiProtheus.execute.transfer.component.read).toHaveBeenCalledWith({
      tokenProtheus: mockSession.token_protheus,
      projectId: PROJECT_ID,
    });
    expect(body.results.map((item) => item.code)).toEqual(["C1"]);
    expect(body.counters.total).toBe(1);
  });

  test("POST sem projectId retorna 400 sem chamar o Protheus (R1)", async () => {
    const { response } = await call(COMPONENT, {
      method: "POST",
      body: { itens: [] },
    });

    expect(response.status).toBe(400);
    expect(
      apiProtheus.execute.transfer.component.create,
    ).not.toHaveBeenCalled();
  });

  test("POST com projectId repassa projectId e não envia projeto no data", async () => {
    apiProtheus.execute.transfer.component.create.mockResolvedValue({
      STATUS_CODE: 201,
      MESSAGE: "ok",
    });

    await call(COMPONENT, {
      method: "POST",
      body: { itens: [], projectId: PROJECT_ID },
    });

    const call0 =
      apiProtheus.execute.transfer.component.create.mock.calls[0][0];

    expect(call0.projectId).toBe(PROJECT_ID);
    expect(call0.data).not.toHaveProperty("projeto");
  });
});
