import responseProtheus from "adapters/api-protheus/response";

const RAW_PROJECT = {
  ID: "PRJ-2026-0414 ",
  NUMERO: "0001",
  STATUS: "Execução",
  CODIGO: "PRJ-2026-0414",
  NOME: "Adutora Industrial Usina Paraná  ",
  CLIENTE: "Usina Paraná Bioenergia S.A.",
  DTINIC: "20260812",
  DTPREV: "20261218",
  DESCRI: "Spools em aço carbono",
  QTDSPOOL: 40,
  QTDSPOOLOK: 24,
};

describe("adapters/api-protheus/response (projeto)", () => {
  describe("parseProject", () => {
    test("normaliza campos do Protheus e usa ID como chave", async () => {
      const results = await responseProtheus.execute.parseProject({
        objects: [RAW_PROJECT],
      });

      expect(results).toEqual([
        {
          id: "PRJ-2026-0414",
          number: "0001",
          status: "Execução",
          code: "PRJ-2026-0414",
          name: "Adutora Industrial Usina Paraná",
          client: "Usina Paraná Bioenergia S.A.",
          dateStart: "20260812",
          dateForecast: "20261218",
          description: "Spools em aço carbono",
          spools: { total: 40, done: 24, percent: 60 },
        },
      ]);
    });

    test("tolera campos ausentes mantendo o id", async () => {
      const [project] = await responseProtheus.execute.parseProject({
        objects: [{ ID: "PRJ-1" }],
      });

      expect(project).toMatchObject({
        id: "PRJ-1",
        name: "",
        client: "",
        spools: { total: 0, done: 0, percent: 0 },
      });
    });

    test("percentual é 0 quando QTDSPOOL é 0", async () => {
      const [project] = await responseProtheus.execute.parseProject({
        objects: [{ ...RAW_PROJECT, QTDSPOOL: 0, QTDSPOOLOK: 0 }],
      });

      expect(project.spools).toEqual({ total: 0, done: 0, percent: 0 });
    });

    test("retorna lista vazia sem objects", async () => {
      expect(await responseProtheus.execute.parseProject({})).toEqual([]);
      expect(await responseProtheus.execute.parseProject(undefined)).toEqual(
        [],
      );
    });
  });

  describe("parseProjectItems", () => {
    test("normaliza dateEnd (DTFIM) e projeto do item", async () => {
      const results = await responseProtheus.execute.parseProjectItems({
        objects: [
          { CODIGO: "SP1", DTFIM: "", PROJETO: "PRJ-2026-0414" },
          { CODIGO: "SP2", DTFIM: "20261001", PROJETO: "PRJ-2026-0414" },
          { CODIGO: "SP3" },
        ],
      });

      expect(results).toHaveLength(3);
      expect(results[0]).toMatchObject({
        dateEnd: "",
        project: { id: "PRJ-2026-0414" },
      });
      expect(results[1].dateEnd).toBe("20261001");
      expect(results[2]).toMatchObject({ dateEnd: "", project: null });
    });
  });

  describe("parseTransfer com projeto", () => {
    const STATUS_LIST = [{ SIGLA: "NF", ORDEM: 1, STATUS: "Aguardando NF" }];

    function rawTransfer(extra) {
      return {
        CODIGO: "T1",
        SIGLA: "NF",
        SPOOLS: ["SP1"],
        DTFIM: "",
        ...extra,
      };
    }

    test("preenche project {id,name} quando PROJETO informado", async () => {
      const { results } = await responseProtheus.execute.parseTransfer({
        STATUS_LIST,
        objects: [
          rawTransfer({
            PROJETO: { id: "PRJ-2026-0414", nome: "Adutora" },
          }),
        ],
      });

      expect(results[0].project).toEqual({
        id: "PRJ-2026-0414",
        name: "Adutora",
      });
    });

    test.each([
      ["ausente", {}],
      ["null", { PROJETO: null }],
      ["vazio", { PROJETO: { id: "", nome: "" } }],
    ])("project é null quando PROJETO %s", async (_, extra) => {
      const { results } = await responseProtheus.execute.parseTransfer({
        STATUS_LIST,
        objects: [rawTransfer(extra)],
      });

      expect(results[0].project).toBeNull();
    });

    test("tolera PROJETO sem nome", async () => {
      const { results } = await responseProtheus.execute.parseTransfer({
        STATUS_LIST,
        objects: [rawTransfer({ PROJETO: { id: "PRJ-1" } })],
      });

      expect(results[0].project).toEqual({ id: "PRJ-1", name: "" });
    });
  });
});
