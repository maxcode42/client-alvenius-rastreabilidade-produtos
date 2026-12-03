import { NotFoundError, ValidationError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: {
    execute: {
      project: { list: jest.fn(), find: jest.fn(), items: jest.fn() },
    },
  },
}));

const TOKEN = "token-protheus";
const PROJECT_ID = "PRJ-2026-0414";

const RAW_PROJECT = {
  ID: PROJECT_ID,
  NUMERO: "0001",
  CODIGO: PROJECT_ID,
  NOME: "Adutora",
  QTDSPOOL: 10,
  QTDSPOOLOK: 5,
};

describe("models/project", () => {
  let project;

  beforeAll(() => {
    project = require("models/project").default;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("findAll", () => {
    test("lista projetos normalizados com total", async () => {
      apiProtheus.execute.project.list.mockResolvedValue({
        objects: [RAW_PROJECT],
      });

      const result = await project.findAll(TOKEN);

      expect(apiProtheus.execute.project.list).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
      });
      expect(result.total).toBe(1);
      expect(result.data[0]).toMatchObject({ id: PROJECT_ID, name: "Adutora" });
    });

    test("sem projetos retorna data vazio e total 0", async () => {
      apiProtheus.execute.project.list.mockResolvedValue({ objects: [] });

      expect(await project.findAll(TOKEN)).toEqual({ data: [], total: 0 });
    });
  });

  describe("findOneById", () => {
    test("retorna o projeto pelo id", async () => {
      apiProtheus.execute.project.find.mockResolvedValue({
        objects: [RAW_PROJECT],
      });

      const result = await project.findOneById(TOKEN, PROJECT_ID);

      expect(apiProtheus.execute.project.find).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
        params: PROJECT_ID,
      });
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe(PROJECT_ID);
    });

    test.each(["", " ", "a b", "a/b", "a?b", "ção", "x".repeat(31), null])(
      "id inválido %p lança ValidationError sem chamar o Protheus",
      async (id) => {
        await expect(project.findOneById(TOKEN, id)).rejects.toBeInstanceOf(
          ValidationError,
        );

        expect(apiProtheus.execute.project.find).not.toHaveBeenCalled();
      },
    );

    test("objects vazio lança NotFoundError", async () => {
      apiProtheus.execute.project.find.mockResolvedValue({ objects: [] });

      await expect(
        project.findOneById(TOKEN, PROJECT_ID),
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("findItems", () => {
    test("retorna itens do projeto e contadores", async () => {
      apiProtheus.execute.project.items.mockResolvedValue({
        objects: [
          { CODIGO: "SP1", DTFIM: "", PROJETO: PROJECT_ID },
          { CODIGO: "SP2", DTFIM: "20261001", PROJETO: PROJECT_ID },
          { CODIGO: "SP3", DTFIM: "", PROJETO: "PRJ-2026-0427" },
        ],
      });

      const result = await project.findItems(TOKEN, PROJECT_ID);

      expect(apiProtheus.execute.project.items).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
        params: PROJECT_ID,
      });
      expect(result.data).toHaveLength(2);
      expect(result.counters).toEqual({
        inTransit: 1,
        completed: 1,
        total: 2,
      });
    });

    test("id inválido lança ValidationError sem chamar o Protheus", async () => {
      await expect(project.findItems(TOKEN, "a b")).rejects.toBeInstanceOf(
        ValidationError,
      );

      expect(apiProtheus.execute.project.items).not.toHaveBeenCalled();
    });

    test("sem itens retorna data vazio e contadores zerados", async () => {
      apiProtheus.execute.project.items.mockResolvedValue({ objects: [] });

      expect(await project.findItems(TOKEN, PROJECT_ID)).toEqual({
        data: [],
        counters: { inTransit: 0, completed: 0, total: 0 },
      });
    });
  });
});
