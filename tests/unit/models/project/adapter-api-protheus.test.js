import responseProtheus from "adapters/api-protheus/response";

const RAW_PROJECT = {
  ID: "PRJ-2026-0414 ",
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
        OBJECTS: [RAW_PROJECT],
      });

      expect(results).toEqual([
        {
          id: "PRJ-2026-0414",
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
        OBJECTS: [{ ID: "PRJ-1" }],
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
        OBJECTS: [{ ...RAW_PROJECT, QTDSPOOL: 0, QTDSPOOLOK: 0 }],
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

    test("preenche project {id,name} com PROJECT_COD e PROJECT do topo", async () => {
      const { results } = await responseProtheus.execute.parseTransfer({
        STATUS_LIST,
        PROJECT: { COD: "PRJ-2026-0414", NOME: "Adutora" },
        OBJECTS: [rawTransfer({ PROJECT_COD: "PRJ-2026-0414" })],
      });

      expect(results[0].project).toEqual({
        id: "PRJ-2026-0414",
        name: "Adutora",
      });
    });

    test("project é null sem PROJECT no topo e sem PROJECT_COD", async () => {
      const { results, project } = await responseProtheus.execute.parseTransfer(
        {
          STATUS_LIST,
          OBJECTS: [rawTransfer({})],
        },
      );

      expect(project).toBeNull();
      expect(results[0].project).toBeNull();
    });

    test("usa PROJECT_COD do item e nome do PROJECT quando coincidem", async () => {
      const { results } = await responseProtheus.execute.parseTransfer({
        STATUS_LIST,
        PROJECT: { COD: "PRJ-1", NOME: "Adutora" },
        OBJECTS: [
          rawTransfer({ PROJECT_COD: "PRJ-1" }),
          rawTransfer({ PROJECT_COD: "PRJ-2" }),
        ],
      });

      expect(results[0].project).toEqual({ id: "PRJ-1", name: "Adutora" });
      expect(results[1].project).toEqual({ id: "PRJ-2", name: "" });
    });

    test("ignora chaves em minúsculas e PROJETO legado", async () => {
      const { results } = await responseProtheus.execute.parseTransfer({
        STATUS_LIST,
        objects: [rawTransfer({ PROJETO: "PRJ-1" })],
      });

      expect(results).toEqual([]);
    });
  });

  describe("parse (spools) com contrato v2", () => {
    const RAW_SPOOL = {
      PROJECT_COD: "PRJ-1",
      COD: "SP01 ",
      DTINIC: "20260416",
      HRINIC: "16:09",
      DTSAID: "        ",
      HRSAID: "     ",
      PROCES: "CA",
      STATUS: "EX",
      DESCRI: "Carretel",
      HISTORICO: [{ DATE: "20260801", PROCESS: "CA", STATUS: "SU" }],
    };

    test("lê OBJECTS, PROJECT, PROJECT_COD e HISTORICO em maiúsculas", async () => {
      const result = await responseProtheus.execute.parse({
        PROJECT: { COD: "PRJ-1", NOME: "Adutora" },
        OBJECTS: [RAW_SPOOL],
      });

      expect(result.data[0]).toMatchObject({
        codigo: "SP01",
        project: { id: "PRJ-1", name: "Adutora" },
        history: [{ date: "20260801", process: "CA", status: "SU" }],
      });
      expect(result.data[0]).not.toHaveProperty("sequence");
      expect(result.data[0]).not.toHaveProperty("user");
    });

    test("ignora a chave objects em minúsculas", async () => {
      const result = await responseProtheus.execute.parse({
        objects: [RAW_SPOOL],
      });

      expect(result.total).toBe(0);
    });
  });

  describe("parseSupplier, parseComponent e parseEnvelope", () => {
    test("parseSupplier lê OBJECTS sem campos podados", async () => {
      const result = await responseProtheus.execute.parseSupplier({
        OBJECTS: [{ CODIGO: "003385", LOJA: "01", NOME: "PETROPASY" }],
      });

      expect(result).toEqual([
        { code: "003385", store: "01", name: "PETROPASY" },
      ]);
    });

    test("parseComponent usa CODIGO, DESCRICAO e PROJECT", async () => {
      const result = await responseProtheus.execute.parseComponent({
        PROJECT: { COD: "PRJ-1", NOME: "Adutora" },
        CODIGO: "FLW1",
        DESCRICAO: "Flange",
      });

      expect(result).toEqual({
        data: [
          {
            codigo: "FLW1",
            descricao: "Flange",
            project: { id: "PRJ-1", name: "Adutora" },
          },
        ],
      });
    });

    test("parseEnvelope converte STATUS_CODE e MESSAGE", () => {
      expect(
        responseProtheus.execute.parseEnvelope({
          STATUS_CODE: 201,
          MESSAGE: "ok",
        }),
      ).toEqual({ status_code: 201, message: "ok" });
    });
  });
});
