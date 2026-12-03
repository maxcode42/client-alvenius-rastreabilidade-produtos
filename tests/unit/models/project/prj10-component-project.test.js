import apiProtheus from "infra/provider/api-protheus";
import responseProtheus from "adapters/api-protheus/response";

jest.mock("infra/provider/api-protheus", () => ({
  __esModule: true,
  default: { execute: { component: { find: jest.fn() } } },
}));

const TOKEN = "token-protheus";

describe("PRJ-10 | models/component.findOnByCode com projeto", () => {
  let component;

  beforeAll(() => {
    component = require("models/component").default;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("retorna project {id,name} quando o Protheus informa projeto", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      codigo: "FLW21224113Z211",
      descricao: "Flange solto",
      projeto: { id: "PRJ-2026-0414", nome: "Adutora Norte" },
    });

    const { data } = await component.findOnByCode(TOKEN, "FLW21224113Z211");

    expect(data).toEqual([
      {
        codigo: "FLW21224113Z211",
        descricao: "Flange solto",
        project: { id: "PRJ-2026-0414", name: "Adutora Norte" },
      },
    ]);
  });

  test.each([
    ["ausente", {}],
    ["null", { projeto: null }],
    ["vazio", { projeto: { id: "", nome: "" } }],
  ])("project é null quando projeto %s", async (_, extra) => {
    apiProtheus.execute.component.find.mockResolvedValue({
      codigo: "FLW1",
      descricao: "Flange",
      ...extra,
    });

    const { data } = await component.findOnByCode(TOKEN, "FLW1");

    expect(data[0].project).toBeNull();
  });

  test("tolera projeto sem nome", async () => {
    apiProtheus.execute.component.find.mockResolvedValue({
      codigo: "FLW1",
      descricao: "Flange",
      projeto: { id: "PRJ-1" },
    });

    const { data } = await component.findOnByCode(TOKEN, "FLW1");

    expect(data[0].project).toEqual({ id: "PRJ-1", name: "" });
  });
});

describe("PRJ-10 | adapter parse (itens do spool) com PROJETO", () => {
  const rawItem = (extra) => ({
    SEQ: "1",
    COD: "SP041500345003",
    STATUS: "SU",
    PROCES: "CA",
    ...extra,
  });

  test("mapeia PROJETO (objeto) para project {id,name}", async () => {
    const result = await responseProtheus.execute.parse({
      objects: [rawItem({ PROJETO: { id: "PRJ-2026-0414", nome: "Adutora" } })],
    });

    expect(result.data[0].project).toEqual({
      id: "PRJ-2026-0414",
      name: "Adutora",
    });
  });

  test("mapeia PROJETO (string) para project {id}", async () => {
    const result = await responseProtheus.execute.parse({
      objects: [rawItem({ PROJETO: "PRJ-2026-0414" })],
    });

    expect(result.data[0].project.id).toBe("PRJ-2026-0414");
  });

  test.each([
    ["ausente", {}],
    ["null", { PROJETO: null }],
    ["vazio", { PROJETO: "" }],
  ])("project é null quando PROJETO %s", async (_, extra) => {
    const result = await responseProtheus.execute.parse({
      objects: [rawItem(extra)],
    });

    expect(result.data[0].project).toBeNull();
  });
});
