import { ValidationError } from "infra/errors";
import { parseProcessList } from "models/process-project-scope";

const response = {
  objects: [
    { COD: "SP01 ", STATUS: "EX", PROJETO: { id: "PRJ-A", nome: "Adutora" } },
    { COD: "SP02 ", STATUS: "EX", PROJETO: "PRJ-A" },
    { COD: "SP03 ", STATUS: "EX", PROJETO: { id: "PRJ-B", nome: "Outro" } },
    { COD: "SP04 ", STATUS: "EX" },
    { COD: "SP05 ", STATUS: "EX", PROJETO: "" },
  ],
};

describe("parseProcessList | filtro por projeto", () => {
  test("sem projectId não filtra", async () => {
    const result = await parseProcessList(response);

    expect(result.total).toBe(5);
  });

  test("com projectId retorna só itens do projeto (objeto ou string)", async () => {
    const result = await parseProcessList(response, "PRJ-A");

    expect(result.total).toBe(2);
    expect(result.data.map((i) => i.codigo)).toEqual(["SP01", "SP02"]);
    expect(result.data.every((i) => i.project?.id === "PRJ-A")).toBe(true);
  });

  test("não inclui itens de outro projeto nem sem projeto", async () => {
    const result = await parseProcessList(response, "PRJ-B");

    expect(result.data.map((i) => i.codigo)).toEqual(["SP03"]);
  });

  test("projeto sem itens retorna lista vazia", async () => {
    const result = await parseProcessList(response, "PRJ-Z");

    expect(result.total).toBe(0);
    expect(result.data).toEqual([]);
  });

  test.each(["", "PRJ 1", "PRJ/1", "á".repeat(3), "A".repeat(31)])(
    "projectId inválido %j lança ValidationError",
    async (projectId) => {
      await expect(parseProcessList(response, projectId)).rejects.toThrow(
        ValidationError,
      );
    },
  );
});
