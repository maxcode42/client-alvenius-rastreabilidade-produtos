import { ValidationError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";
import responseProtheus from "adapters/api-protheus/response";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: { execute: { component: { find: jest.fn() } } },
}));

const TOKEN = "token-protheus";
const PROJECT_ID = "PRJ-2026-0414";

describe("PRJ-10 | models/component.findOnByCode com projeto", () => {
  let component;

  beforeAll(() => {
    component = require("models/component").default;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("retorna project {id,name} do PROJECT do Protheus e repassa projectId", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      PROJECT: { COD: PROJECT_ID, NOME: "Adutora Norte" },
      CODIGO: "FLW21224113Z211",
      DESCRICAO: "Flange solto",
      MESSAGE: "Produto cadastrado",
    });

    const { data } = await component.findOnByCode(
      TOKEN,
      "FLW21224113Z211",
      PROJECT_ID,
    );

    expect(apiProtheus.execute.component.find).toHaveBeenCalledWith({
      tokenProtheus: TOKEN,
      params: "FLW21224113Z211",
      projectId: PROJECT_ID,
    });
    expect(data).toEqual([
      {
        codigo: "FLW21224113Z211",
        descricao: "Flange solto",
        project: { id: PROJECT_ID, name: "Adutora Norte" },
      },
    ]);
  });

  test.each([
    ["ausente", {}],
    ["null", { PROJECT: null }],
    ["vazio", { PROJECT: { COD: "", NOME: "" } }],
  ])("project é null quando PROJECT %s", async (_, extra) => {
    apiProtheus.execute.component.find.mockResolvedValue({
      CODIGO: "FLW1",
      DESCRICAO: "Flange",
      ...extra,
    });

    const { data } = await component.findOnByCode(TOKEN, "FLW1", PROJECT_ID);

    expect(data[0].project).toBeNull();
  });

  test("tolera PROJECT sem nome", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      CODIGO: "FLW1",
      DESCRICAO: "Flange",
      PROJECT: { COD: "PRJ-1" },
    });

    const { data } = await component.findOnByCode(TOKEN, "FLW1", PROJECT_ID);

    expect(data[0].project).toEqual({ id: "PRJ-1", name: "" });
  });

  test.each([
    [undefined, "Projeto ativo não informado"],
    [null, "Projeto ativo não informado"],
    ["", "Projeto ativo não informado"],
    ["a b", "Identificador de projeto inválido."],
    ["x".repeat(31), "Identificador de projeto inválido."],
  ])(
    "projectId %p lança ValidationError sem chamar o Protheus",
    async (projectId, message) => {
      const error = await component
        .findOnByCode(TOKEN, "FLW1", projectId)
        .catch((e) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe(message);
      expect(apiProtheus.execute.component.find).not.toHaveBeenCalled();
    },
  );
});

describe("PRJ-10 | adapter parse (itens do spool) com PROJECT_COD", () => {
  const rawItem = (extra) => ({
    COD: "SP041500345003",
    STATUS: "SU",
    PROCES: "CA",
    ...extra,
  });

  test("mapeia PROJECT_COD e PROJECT do topo para project {id,name}", async () => {
    const result = await responseProtheus.execute.parse({
      PROJECT: { COD: PROJECT_ID, NOME: "Adutora" },
      OBJECTS: [rawItem({ PROJECT_COD: PROJECT_ID })],
    });

    expect(result.data[0].project).toEqual({
      id: PROJECT_ID,
      name: "Adutora",
    });
  });

  test("mapeia PROJECT_COD sem PROJECT para project {id}", async () => {
    const result = await responseProtheus.execute.parse({
      OBJECTS: [rawItem({ PROJECT_COD: PROJECT_ID })],
    });

    expect(result.data[0].project).toEqual({ id: PROJECT_ID, name: "" });
  });

  test.each([
    ["ausente", {}],
    ["null", { PROJECT_COD: null }],
    ["vazio", { PROJECT_COD: "" }],
  ])("project é null quando PROJECT_COD %s", async (_, extra) => {
    const result = await responseProtheus.execute.parse({
      OBJECTS: [rawItem(extra)],
    });

    expect(result.data[0].project).toBeNull();
  });
});
