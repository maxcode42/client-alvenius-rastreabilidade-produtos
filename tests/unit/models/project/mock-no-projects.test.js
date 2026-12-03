const noProjects = require("tests/mocks/api-protheus/no-projects");
const {
  registerProjectRoutes,
} = require("tests/mocks/api-protheus/project-routes");
const {
  applyProjectToTransfer,
} = require("tests/mocks/api-protheus/project-fixtures");

function listProjects() {
  const handlers = {};
  const res = {
    writeHead: jest.fn(),
    end: jest.fn(),
  };

  registerProjectRoutes({
    on: (method, path, handler) => {
      handlers[`${method} ${path}`] = handler;
    },
  });

  return {
    run: async (path, query = {}) => {
      await handlers[`GET ${path}`]({}, res, { query });

      return JSON.parse(res.end.mock.calls.at(-1)[0]);
    },
  };
}

describe("mock Protheus | modo sem projetos", () => {
  afterEach(() => {
    noProjects.setEnabled(false);
  });

  test("desligado, lista inclui PRJ-VAZIO", async () => {
    const body = await listProjects().run("/wsrastreio/project");

    expect(body.objects.some((p) => p.ID === "PRJ-VAZIO")).toBe(true);
  });

  test("ligado, lista de projetos vem com objects []", async () => {
    noProjects.setEnabled(true);

    const body = await listProjects().run("/wsrastreio/project");

    expect(body).toEqual({ objects: [] });
  });

  test("ligado, find responde 404 do Protheus", async () => {
    noProjects.setEnabled(true);

    const body = await listProjects().run("/wsrastreio/project", {
      id: "PRJ-2026-0414",
    });

    expect(body.status_code).toBe(404);
  });

  test("ligado, transferência por projeto vem vazia mantendo STATUS_LIST", () => {
    const data = {
      STATUS_LIST: [{ SIGLA: "SC", ORDEM: 1 }],
      objects: [{ CODIGO: "000001" }],
    };

    noProjects.setEnabled(true);

    expect(applyProjectToTransfer(data, "PRJ-2026-0414")).toEqual({
      STATUS_LIST: data.STATUS_LIST,
      objects: [],
    });
  });

  test("stripProjects remove PROJETO dos itens", () => {
    expect(
      noProjects.stripProjects([{ COD: "A", PROJETO: { id: "X" } }]),
    ).toEqual([{ COD: "A" }]);
  });

  test("sem override, usa MOCK_NO_PROJECTS da env; POST sobrescreve", () => {
    const original = process.env.MOCK_NO_PROJECTS;

    try {
      process.env.MOCK_NO_PROJECTS = "true";
      jest.isolateModules(() => {
        const fresh = require("tests/mocks/api-protheus/no-projects");

        expect(fresh.enabled()).toBe(true);
        expect(fresh.setEnabled(false)).toBe(false);
        expect(fresh.enabled()).toBe(false);
      });

      process.env.MOCK_NO_PROJECTS = "false";
      jest.isolateModules(() => {
        expect(require("tests/mocks/api-protheus/no-projects").enabled()).toBe(
          false,
        );
      });
    } finally {
      if (original === undefined) delete process.env.MOCK_NO_PROJECTS;
      else process.env.MOCK_NO_PROJECTS = original;
    }
  });

  test("setEnabled alterna o modo em runtime", () => {
    expect(noProjects.setEnabled(true)).toBe(true);
    expect(noProjects.snapshot()).toEqual({ enabled: true });
    expect(noProjects.setEnabled(false)).toBe(false);
  });
});
