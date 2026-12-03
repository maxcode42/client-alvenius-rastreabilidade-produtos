import { ValidationError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";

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

function rawTransfer(code, projectId, sigla = "SC") {
  return {
    CODIGO: code,
    SIGLA: sigla,
    SPOOLS: ["SP1"],
    DTFIM: "",
    ...(projectId ? { PROJETO: { id: projectId, nome: "Nome" } } : {}),
  };
}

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
    test("envia o projectId como QrCode.PROJETO", async () => {
      apiProtheus.execute.register.create.mockResolvedValue({
        status_code: 201,
      });

      await register.create({ ...registerInput, projectId: PROJECT_ID }, TOKEN);

      const { data } = apiProtheus.execute.register.create.mock.calls[0][0];
      expect(data.QrCode.PROJETO).toBe(PROJECT_ID);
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
        objects: [],
      });

      await transferProcess.findAll(TOKEN, "CA", PROJECT_ID);

      expect(apiProtheus.execute.transfer.process.read).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
        params: "CA",
        projectId: PROJECT_ID,
      });
    });

    test("findAll não retorna itens de outro projeto e calcula contadores", async () => {
      apiProtheus.execute.transfer.process.read.mockResolvedValue({
        STATUS_LIST,
        objects: [
          rawTransfer("T1", PROJECT_ID),
          rawTransfer("T2", PROJECT_ID, "NF"),
          rawTransfer("T3", OTHER_ID),
          rawTransfer("T4", null),
        ],
      });

      const result = await transferProcess.findAll(TOKEN, "CA", PROJECT_ID);

      expect(result.results.map((item) => item.code)).toEqual(["T1", "T2"]);
      expect(result.counters).toEqual({
        inTransit: 1,
        completed: 1,
        total: 2,
      });
    });

    test("findAll com id inválido lança ValidationError sem chamar o Protheus", async () => {
      await expect(
        transferProcess.findAll(TOKEN, "CA", "a b"),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(apiProtheus.execute.transfer.process.read).not.toHaveBeenCalled();
    });

    test("create envia projeto no corpo", async () => {
      apiProtheus.execute.transfer.process.create.mockResolvedValue({});

      await transferProcess.create(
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

      const { data } =
        apiProtheus.execute.transfer.process.create.mock.calls[0][0];
      expect(data.projeto).toBe(PROJECT_ID);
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
    test("findAll repassa projectId e filtra pelo projeto", async () => {
      apiProtheus.execute.transfer.component.read.mockResolvedValue({
        STATUS_LIST,
        objects: [rawTransfer("C1", PROJECT_ID), rawTransfer("C2", OTHER_ID)],
      });

      const result = await transferComponent.findAll(TOKEN, PROJECT_ID);

      expect(apiProtheus.execute.transfer.component.read).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
        projectId: PROJECT_ID,
      });
      expect(result.results.map((item) => item.code)).toEqual(["C1"]);
      expect(result.counters.total).toBe(1);
    });

    test("create envia projeto e sem projeto lança ValidationError", async () => {
      apiProtheus.execute.transfer.component.create.mockResolvedValue({});

      await transferComponent.create(
        TOKEN,
        { itens: [], projectId: PROJECT_ID },
        "CA",
      );

      const { data } =
        apiProtheus.execute.transfer.component.create.mock.calls[0][0];
      expect(data.projeto).toBe(PROJECT_ID);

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
