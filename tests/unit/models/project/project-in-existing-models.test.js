import { InternalServerError, ValidationError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";
import { buildRawTransfer } from "tests/helpers/domain-fixtures";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: {
    execute: {
      register: { create: jest.fn() },
      transfer: {
        process: { read: jest.fn(), create: jest.fn() },
        component: { read: jest.fn(), create: jest.fn() },
      },
    },
  },
}));

const TOKEN = "token-protheus";
const PROJECT_ID = "PRJ-2026-0414";
const OTHER_ID = "PRJ-2026-0427";

const STATUS_LIST = [
  { SIGLA: "SC", ORDEM: 1, STATUS: "Aguardando SC" },
  { SIGLA: "NF", ORDEM: 2, STATUS: "Aguardando NF" },
];

const registerInput = {
  spool: { codigo: "SP041500345003", descricao: "Carretel" },
  itens: [],
};

describe("projeto nos models existentes", () => {
  let register;
  let transferProcess;
  let transferComponent;

  beforeAll(() => {
    register = require("models/register").default;
    transferProcess = require("models/transfer/process").default;
    transferComponent = require("models/transfer/component").default;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("register.create (R1)", () => {
    test("envia o projectId como QrCode.PROJECT_COD", async () => {
      apiProtheus.execute.register.create.mockResolvedValue({
        STATUS_CODE: 201,
        MESSAGE: "Registro importado com sucesso",
      });

      const result = await register.create(
        { ...registerInput, projectId: PROJECT_ID },
        TOKEN,
      );

      const { data } = apiProtheus.execute.register.create.mock.calls[0][0];
      expect(data.QrCode.PROJECT_COD).toBe(PROJECT_ID);
      expect(data.QrCode).not.toHaveProperty("PROJETO");
      expect(result).toEqual({
        status_code: 201,
        message: "Registro importado com sucesso",
      });
    });

    test.each([undefined, null, "", "  ", "a b", "x".repeat(31)])(
      "projectId %p lança ValidationError sem chamar o Protheus",
      async (projectId) => {
        await expect(
          register.create({ ...registerInput, projectId }, TOKEN),
        ).rejects.toBeInstanceOf(ValidationError);

        expect(apiProtheus.execute.register.create).not.toHaveBeenCalled();
      },
    );
  });

  describe("transfer/process", () => {
    test("findAll repassa projectId ao provider", async () => {
      apiProtheus.execute.transfer.process.read.mockResolvedValue({
        STATUS_LIST,
        OBJECTS: [],
      });

      await transferProcess.findAll(TOKEN, "CA", PROJECT_ID);

      expect(apiProtheus.execute.transfer.process.read).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
        params: "CA",
        projectId: PROJECT_ID,
      });
    });

    test("findAll não filtra no Next e calcula contadores sobre o retorno do Protheus", async () => {
      apiProtheus.execute.transfer.process.read.mockResolvedValue({
        STATUS_LIST,
        PROJECT: { COD: PROJECT_ID, NOME: "Adutora" },
        OBJECTS: [
          buildRawTransfer("T1", PROJECT_ID),
          buildRawTransfer("T2", PROJECT_ID, "NF"),
        ],
      });

      const result = await transferProcess.findAll(TOKEN, "CA", PROJECT_ID);

      expect(result.project).toEqual({ id: PROJECT_ID, name: "Adutora" });
      expect(result.results.map((item) => item.code)).toEqual(["T1", "T2"]);
      expect(result.counters).toEqual({
        inTransit: 1,
        completed: 1,
        total: 2,
      });
    });

    test("findAll com PROJECT diferente do solicitado lança InternalServerError", async () => {
      apiProtheus.execute.transfer.process.read.mockResolvedValue({
        STATUS_LIST,
        PROJECT: { COD: OTHER_ID, NOME: "Outro" },
        OBJECTS: [],
      });

      await expect(
        transferProcess.findAll(TOKEN, "CA", PROJECT_ID),
      ).rejects.toBeInstanceOf(InternalServerError);
    });

    test.each([
      [undefined, "Projeto ativo não informado"],
      ["a b", "Identificador de projeto inválido."],
    ])(
      "findAll com projectId %p lança ValidationError sem chamar o Protheus",
      async (projectId, message) => {
        const error = await transferProcess
          .findAll(TOKEN, "CA", projectId)
          .catch((e) => e);

        expect(error).toBeInstanceOf(ValidationError);
        expect(error.message).toBe(message);
        expect(
          apiProtheus.execute.transfer.process.read,
        ).not.toHaveBeenCalled();
      },
    );

    test("create repassa projectId ao provider fora do corpo", async () => {
      apiProtheus.execute.transfer.process.create.mockResolvedValue({
        STATUS_CODE: 201,
        MESSAGE: "ok",
      });

      const result = await transferProcess.create(
        TOKEN,
        {
          spools: ["SP1"],
          supplier_origin: "1",
          supplier_destination: "2",
          process: "CA",
          third: "S",
          projectId: PROJECT_ID,
        },
        "CA",
      );

      const call = apiProtheus.execute.transfer.process.create.mock.calls[0][0];
      expect(call.projectId).toBe(PROJECT_ID);
      expect(call.data).not.toHaveProperty("projeto");
      expect(result).toEqual({ status_code: 201, message: "ok" });
    });

    test("create sem projeto lança ValidationError sem chamar o Protheus", async () => {
      await expect(
        transferProcess.create(TOKEN, { spools: ["SP1"] }, "CA"),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(
        apiProtheus.execute.transfer.process.create,
      ).not.toHaveBeenCalled();
    });
  });

  describe("transfer/component", () => {
    test("findAll repassa projectId e não filtra no Next", async () => {
      apiProtheus.execute.transfer.component.read.mockResolvedValue({
        STATUS_LIST,
        PROJECT: { COD: PROJECT_ID, NOME: "Adutora" },
        OBJECTS: [buildRawTransfer("C1", PROJECT_ID)],
      });

      const result = await transferComponent.findAll(TOKEN, PROJECT_ID);

      expect(apiProtheus.execute.transfer.component.read).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
        projectId: PROJECT_ID,
      });
      expect(result.results.map((item) => item.code)).toEqual(["C1"]);
      expect(result.counters.total).toBe(1);
    });

    test("create repassa projectId fora do corpo e sem projeto lança ValidationError", async () => {
      apiProtheus.execute.transfer.component.create.mockResolvedValue({
        STATUS_CODE: 201,
        MESSAGE: "ok",
      });

      await transferComponent.create(
        TOKEN,
        { itens: [], projectId: PROJECT_ID },
        "CA",
      );

      const call =
        apiProtheus.execute.transfer.component.create.mock.calls[0][0];
      expect(call.projectId).toBe(PROJECT_ID);
      expect(call.data).not.toHaveProperty("projeto");

      apiProtheus.execute.transfer.component.create.mockClear();

      await expect(
        transferComponent.create(TOKEN, { itens: [] }, "CA"),
      ).rejects.toBeInstanceOf(ValidationError);
      expect(
        apiProtheus.execute.transfer.component.create,
      ).not.toHaveBeenCalled();
    });
  });
});
