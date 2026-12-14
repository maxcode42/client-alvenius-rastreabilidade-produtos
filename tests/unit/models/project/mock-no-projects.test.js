const noProjects = require("tests/mocks/api-protheus/no-projects");
const { httpSetup } = require("tests/mocks/api-protheus/http-setup");

function registerRoutes() {
  const handlers = {};

  httpSetup({
    on: (method, path, handler) => {
      handlers[`${method} ${path}`] = handler;
    },
  });

  return handlers;
}

function callRoute(handlers, route, { query = {}, body } = {}) {
  const res = { writeHead: jest.fn(), end: jest.fn() };
  const handler = handlers[route];

  return handler({ body }, res, { query }).then(() => ({
    httpStatus: res.writeHead.mock.calls.at(-1)[0],
    body: JSON.parse(res.end.mock.calls.at(-1)[0]),
  }));
}

describe("mock Protheus | modo sem projetos", () => {
  let handlers;

  beforeEach(() => {
    handlers = registerRoutes();
  });

  afterEach(() => {
    noProjects.setEnabled(false);
  });

  describe("POST '/wsrastreio'", () => {
    test("Without QrCode.PROJECT_COD returns 400 in the body", async () => {
      const { httpStatus, body } = await callRoute(
        handlers,
        "POST /wsrastreio",
        {
          body: { QrCode: { COD: "SP1" } },
        },
      );

      expect(httpStatus).toBe(200);
      expect(body).toEqual({
        STATUS_CODE: 400,
        MESSAGE: "Projeto ativo não informado",
      });
    });

    test("With a known QrCode.PROJECT_COD returns 201", async () => {
      const { httpStatus } = await callRoute(handlers, "POST /wsrastreio", {
        body: { QrCode: { PROJECT_COD: "PRJ-2026-0414" } },
      });

      expect(httpStatus).toBe(201);
    });
  });

  describe("GET '/wsrastreio/project'", () => {
    test("Lists PRJ-VAZIO when the mode is off", async () => {
      const { body } = await callRoute(handlers, "GET /wsrastreio/project");

      expect(body.OBJECTS.some((p) => p.ID === "PRJ-VAZIO")).toBe(true);
    });

    test("Returns only the approved UI fields", async () => {
      const { body } = await callRoute(handlers, "GET /wsrastreio/project");

      expect(Object.keys(body.OBJECTS[0])).toEqual([
        "ID",
        "STATUS",
        "CODIGO",
        "NOME",
        "CLIENTE",
        "DTINIC",
        "DTPREV",
        "DESCRI",
        "QTDSPOOL",
        "QTDSPOOLOK",
      ]);
    });

    test("Ignores the removed id query and keeps listing", async () => {
      const { body } = await callRoute(handlers, "GET /wsrastreio/project", {
        query: { id: "PRJ-2026-0414" },
      });

      expect(body.OBJECTS.length).toBeGreaterThan(1);
    });

    test("Returns OBJECTS [] when the mode is on", async () => {
      noProjects.setEnabled(true);

      const { body } = await callRoute(handlers, "GET /wsrastreio/project");

      expect(body).toEqual({ OBJECTS: [] });
    });
  });

  describe("rotas removidas", () => {
    test("Does not register project/items", () => {
      expect(handlers["GET /wsrastreio/project/items"]).toBeUndefined();
    });
  });

  describe("GET '/wsrastreio/lista'", () => {
    const query = { sigla: "CA", project: "PRJ-2026-0414" };

    test("Returns spools of the project when the mode is off", async () => {
      const { body } = await callRoute(handlers, "GET /wsrastreio/lista", {
        query,
      });

      expect(body.PROJECT).toEqual({
        COD: "PRJ-2026-0414",
        NOME: "Adutora Industrial Usina Paraná",
      });
      expect(body.OBJECTS.length).toBeGreaterThan(0);
      expect(body.OBJECTS.every((i) => i.PROJECT_COD === query.project)).toBe(
        true,
      );
    });

    test("Responds project not found when the mode is on", async () => {
      noProjects.setEnabled(true);

      const { body } = await callRoute(handlers, "GET /wsrastreio/lista", {
        query,
      });

      expect(body).toEqual({
        STATUS_CODE: 404,
        MESSAGE: "Projeto não encontrado",
      });
    });

    test("Responds 400 when project is missing", async () => {
      const { body } = await callRoute(handlers, "GET /wsrastreio/lista", {
        query: { sigla: "CA" },
      });

      expect(body).toEqual({
        STATUS_CODE: 400,
        MESSAGE: "Projeto ativo não informado",
      });
    });
  });

  describe("GET '/wsrastreio/transfer'", () => {
    test("Responds project not found when the mode is on", async () => {
      noProjects.setEnabled(true);

      const { body } = await callRoute(handlers, "GET /wsrastreio/transfer", {
        query: { process: "CA", project: "PRJ-2026-0414" },
      });

      expect(body.STATUS_CODE).toBe(404);
    });
  });

  describe("stripProjects", () => {
    test("Removes PROJECT_COD from items", () => {
      expect(
        noProjects.stripProjects([{ COD: "A", PROJECT_COD: "X" }]),
      ).toEqual([{ COD: "A" }]);
    });
  });

  describe("configuração do modo", () => {
    test("Uses MOCK_NO_PROJECTS from env and lets setEnabled override it", () => {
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
          expect(
            require("tests/mocks/api-protheus/no-projects").enabled(),
          ).toBe(false);
        });
      } finally {
        if (original === undefined) delete process.env.MOCK_NO_PROJECTS;
        else process.env.MOCK_NO_PROJECTS = original;
      }
    });

    test("Toggles the mode at runtime", () => {
      expect(noProjects.setEnabled(true)).toBe(true);
      expect(noProjects.snapshot()).toEqual({ enabled: true });
      expect(noProjects.setEnabled(false)).toBe(false);
    });
  });
});
