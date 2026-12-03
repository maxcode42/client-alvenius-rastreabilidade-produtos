import responseProtheus from "adapters/api-protheus/response";
import { scopeToProject } from "models/transfer/project-scope";

const { buildTransferQuantities } = responseProtheus.execute;

const STATUS_LIST = [
  { acronym: "SC", order: 1, text: "Aguardando SC" },
  { acronym: "PV", order: 2, text: "Aguardando PV" },
  { acronym: "RO", order: 3, text: "Aguardando ROM" },
  { acronym: "NF", order: 4, text: "Aguardando NF" },
  { acronym: "EM", order: 5, text: "Nota Emitida" },
];

function item(code, status, projectId, dateEnd = "") {
  return {
    code,
    dateEnd,
    status,
    project: projectId ? { id: projectId, name: "" } : null,
  };
}

describe("buildTransferQuantities", () => {
  test("sem STATUS_LIST retorna []", () => {
    expect(buildTransferQuantities([], [item("1", ["SC"], "PRJ-A")])).toEqual(
      [],
    );
    expect(buildTransferQuantities()).toEqual([]);
  });

  test("lista zerada na ordem do status_list, com descrição", () => {
    const quantities = buildTransferQuantities(STATUS_LIST, []);

    expect(quantities.map((q) => q.status_acronym)).toEqual([
      "SC",
      "PV",
      "RO",
      "NF",
      "EM",
    ]);
    expect(quantities.every((q) => q.quantity === 0)).toBe(true);
    expect(quantities[0]).toEqual({
      status_acronym: "SC",
      name: "Aguardando SC",
      description: "(solicitação de compra)",
      quantity: 0,
    });
    expect(quantities[4].description).toBe("(transferência concluída)");
  });

  test("item conta apenas no último status do array status", () => {
    const quantities = buildTransferQuantities(STATUS_LIST, [
      item("1", ["SC"]),
      item("2", ["SC", "PV"]),
      item("3", ["SC", "PV", "RO", "NF", "EM"]),
      item("4", ["SC", "PV"]),
    ]);

    expect(
      Object.fromEntries(quantities.map((q) => [q.status_acronym, q.quantity])),
    ).toEqual({ SC: 1, PV: 2, RO: 0, NF: 0, EM: 1 });
  });

  test("status novo em STATUS_LIST aparece com descrição vazia", () => {
    const quantities = buildTransferQuantities(
      [...STATUS_LIST, { acronym: "XX", order: 6, text: "Novo" }],
      [item("1", ["SC", "PV", "RO", "NF", "EM", "XX"])],
    );
    const novo = quantities.find((q) => q.status_acronym === "XX");

    expect(novo).toEqual({
      status_acronym: "XX",
      name: "Novo",
      description: "",
      quantity: 1,
    });
  });

  test("item sem status ou com status fora da lista é ignorado", () => {
    const quantities = buildTransferQuantities(STATUS_LIST, [
      item("1", []),
      item("2", undefined),
      item("3", ["ZZ"]),
    ]);

    expect(quantities.every((q) => q.quantity === 0)).toBe(true);
  });
});

describe("scopeToProject | quantities e total", () => {
  const parsed = {
    status_list: STATUS_LIST,
    results: [
      item("1", ["SC"], "PRJ-A"),
      item("2", ["SC", "PV"], "PRJ-A"),
      item("3", ["SC", "PV", "RO", "NF", "EM"], "PRJ-A", "2026-08-20"),
      item("4", ["SC", "PV", "RO", "NF"], "PRJ-B"),
      item("5", ["SC"], null),
    ],
  };

  test("quantities e total consideram só itens do projeto", () => {
    const scoped = scopeToProject(parsed, "PRJ-A");

    expect(scoped.total).toBe(3);
    expect(scoped.results.map((i) => i.code)).toEqual(["1", "2", "3"]);
    expect(
      Object.fromEntries(
        scoped.quantities.map((q) => [q.status_acronym, q.quantity]),
      ),
    ).toEqual({ SC: 1, PV: 1, RO: 0, NF: 0, EM: 1 });
    expect(scoped.status_list).toEqual(STATUS_LIST);
    expect(scoped.counters).toEqual({ inTransit: 2, completed: 1, total: 3 });
  });

  test("projeto sem itens zera quantities e total", () => {
    const scoped = scopeToProject(parsed, "PRJ-Z");

    expect(scoped.total).toBe(0);
    expect(scoped.results).toEqual([]);
    expect(scoped.quantities.every((q) => q.quantity === 0)).toBe(true);
  });

  test("sem status_list retorna status_list e quantities vazios", () => {
    const scoped = scopeToProject(
      { results: [item("1", ["SC"], "PRJ-A")] },
      "PRJ-A",
    );

    expect(scoped.status_list).toEqual([]);
    expect(scoped.quantities).toEqual([]);
    expect(scoped.total).toBe(1);
  });
});
