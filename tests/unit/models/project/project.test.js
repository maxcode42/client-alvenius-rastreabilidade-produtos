import apiProtheus from "infra/provider/api-protheus";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: {
    execute: {
      project: { list: jest.fn() },
    },
  },
}));

const TOKEN = "token-protheus";
const PROJECT_ID = "PRJ-2026-0414";

const RAW_PROJECT = {
  ID: PROJECT_ID,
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
        OBJECTS: [RAW_PROJECT],
      });

      const result = await project.findAll(TOKEN);

      expect(apiProtheus.execute.project.list).toHaveBeenCalledWith({
        tokenProtheus: TOKEN,
      });
      expect(result.total).toBe(1);
      expect(result.data[0]).toMatchObject({ id: PROJECT_ID, name: "Adutora" });
    });

    test("sem projetos retorna data vazio e total 0", async () => {
      apiProtheus.execute.project.list.mockResolvedValue({ OBJECTS: [] });

      expect(await project.findAll(TOKEN)).toEqual({ data: [], total: 0 });
    });
  });
});
