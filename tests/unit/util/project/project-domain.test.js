import {
  assertProjectActive,
  countersByProject,
  filterByProject,
  isSameProject,
  isValidProjectId,
  normalizeProject,
} from "util/project";
import { ValidationError } from "infra/errors";

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora" };
const PROJECT_B = { id: "PRJ-2026-0427", name: "Estação Norte" };

describe("util/project", () => {
  describe("isValidProjectId (R6)", () => {
    it.each(["PRJ-2026-0414", "a", "A.b_c-9", "x".repeat(30)])(
      "aceita %p",
      (id) => {
        expect(isValidProjectId(id)).toBe(true);
      },
    );

    it.each([
      "",
      " ",
      "  ",
      null,
      undefined,
      123,
      "PRJ 2026",
      " PRJ-1",
      "PRJ-1 ",
      "PRJ-ção",
      "PRJ/2026",
      "PRJ?id=1",
      "PRJ#1",
      "PRJ%20",
      "x".repeat(31),
    ])("rejeita %p", (id) => {
      expect(isValidProjectId(id)).toBe(false);
    });
  });

  describe("normalizeProject", () => {
    const raw = {
      ID: "PRJ-2026-0414",
      NUMERO: "0001",
      STATUS: "Execução",
      CODIGO: "PRJ-2026-0414",
      NOME: "Adutora Industrial Usina Paraná",
      CLIENTE: "Usina Paraná Bioenergia S.A.",
      DTINIC: "20260812",
      DTPREV: "20261218",
      DESCRI: "Spools em aço carbono",
      QTDSPOOL: 40,
      QTDSPOOLOK: 24,
    };

    it("mapeia campos do Protheus; id é a chave e NOME é o nome", () => {
      expect(normalizeProject(raw)).toMatchObject({
        id: "PRJ-2026-0414",
        numero: "0001",
        status: "Execução",
        codigo: "PRJ-2026-0414",
        nome: "Adutora Industrial Usina Paraná",
        cliente: "Usina Paraná Bioenergia S.A.",
      });
    });

    it("tolera campos ausentes mantendo o id", () => {
      const project = normalizeProject({ ID: "PRJ-1" });

      expect(project.id).toBe("PRJ-1");
      expect(project.nome ?? "").toBe("");
      expect(project.cliente ?? "").toBe("");
    });

    it("não usa CODIGO/NUMERO como chave", () => {
      const project = normalizeProject({ ...raw, ID: "ID-9" });

      expect(project.id).toBe("ID-9");
    });

    it("tolera entrada vazia", () => {
      expect(() => normalizeProject({})).not.toThrow();
      expect(() => normalizeProject(undefined)).not.toThrow();
    });
  });

  describe("isSameProject", () => {
    it("compara por id", () => {
      expect(isSameProject(PROJECT_A, { ...PROJECT_A, name: "Outro" })).toBe(
        true,
      );
      expect(isSameProject(PROJECT_A, PROJECT_B)).toBe(false);
    });

    it("retorna false com projeto ausente", () => {
      expect(isSameProject(null, PROJECT_A)).toBe(false);
      expect(isSameProject(PROJECT_A, undefined)).toBe(false);
      expect(isSameProject(null, null)).toBe(false);
    });
  });

  describe("assertProjectActive (R1)", () => {
    it.each([null, undefined, {}, { id: "" }])(
      "lança ValidationError (400) sem projeto ativo: %p",
      (value) => {
        let error;
        try {
          assertProjectActive(value);
        } catch (e) {
          error = e;
        }

        expect(error).toBeInstanceOf(ValidationError);
        expect(error.statusCode).toBe(400);
      },
    );

    it("não lança com projeto ativo", () => {
      expect(() => assertProjectActive(PROJECT_A)).not.toThrow();
    });
  });

  describe("filterByProject (R4)", () => {
    const items = [
      { code: "1", project: PROJECT_A },
      { code: "2", project: PROJECT_B },
      { code: "3", project: null },
      { code: "4" },
      { code: "5", project: { id: PROJECT_A.id } },
    ];

    it("retorna só itens do projeto", () => {
      expect(filterByProject(items, PROJECT_A.id).map((i) => i.code)).toEqual([
        "1",
        "5",
      ]);
    });

    it("não retorna itens de outro projeto nem sem projeto", () => {
      const result = filterByProject(items, PROJECT_B.id);

      expect(result.map((i) => i.code)).toEqual(["2"]);
    });

    it("retorna lista vazia sem itens ou sem correspondência", () => {
      expect(filterByProject([], PROJECT_A.id)).toEqual([]);
      expect(filterByProject(undefined, PROJECT_A.id)).toEqual([]);
      expect(filterByProject(items, "OUTRO")).toEqual([]);
    });
  });

  describe("countersByProject (R4)", () => {
    const items = [
      { project: PROJECT_A, dateEnd: "" },
      { project: PROJECT_A, dateEnd: "20261001" },
      { project: PROJECT_A, dateEnd: "20261002" },
      { project: PROJECT_B, dateEnd: "" },
      { project: null, dateEnd: "20261001" },
    ];

    it("conta Em Trânsito/Concluído/Total só do projeto", () => {
      expect(countersByProject(items, PROJECT_A.id)).toEqual({
        inTransit: 1,
        completed: 2,
        total: 3,
      });
    });

    it("zera contadores sem itens do projeto", () => {
      expect(countersByProject(items, "OUTRO")).toEqual({
        inTransit: 0,
        completed: 0,
        total: 0,
      });
      expect(countersByProject([], PROJECT_A.id)).toEqual({
        inTransit: 0,
        completed: 0,
        total: 0,
      });
    });
  });
});
