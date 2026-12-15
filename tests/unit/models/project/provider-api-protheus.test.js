import {
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";

const {
  SPECIAL_PASSWORD_USER,
} = require("tests/mocks/api-protheus/special-password-user");

const BASE_URL = "http://protheus.test";
const TOKEN = "token-protheus";
const PROJECT_ID = "PRJ-2026-0414";

const ORIGINAL_ENV = {
  API_PROTHEUS_BASE_URL: process.env.API_PROTHEUS_BASE_URL,
  API_TEST_PROTHEUS_BASE_URL: process.env.API_TEST_PROTHEUS_BASE_URL,
};

function mockProtheusResponse(body, status = 200) {
  global.fetch.mockResolvedValueOnce({
    status,
    json: jest.fn().mockResolvedValue(body),
  });
}

function restoreEnvVar(key, value) {
  if (value === undefined) {
    delete process.env[key];
  } else {
    process.env[key] = value;
  }
}

describe("infra/provider/api-protheus (grupo project e projeto)", () => {
  beforeEach(() => {
    process.env.API_PROTHEUS_BASE_URL = BASE_URL;
    process.env.API_TEST_PROTHEUS_BASE_URL = BASE_URL;
    global.fetch = jest.fn();
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    Object.entries(ORIGINAL_ENV).forEach(([key, value]) =>
      restoreEnvVar(key, value),
    );
  });

  describe("project.list", () => {
    test("chama GET wsrastreio/project com o token", async () => {
      const body = { OBJECTS: [{ ID: PROJECT_ID }] };
      mockProtheusResponse(body);

      const result = await apiProtheus.execute.project.list({
        tokenProtheus: TOKEN,
      });

      expect(result).toEqual(body);
      expect(global.fetch).toHaveBeenCalledTimes(1);
      const [url, options] = global.fetch.mock.calls[0];
      expect(url).toBe(`${BASE_URL}/wsrastreio/project`);
      expect(options.method).toBe("GET");
      expect(options.headers.Authorization).toBe(`Bearer ${TOKEN}`);
    });

    test("405 no corpo retorna lista vazia", async () => {
      mockProtheusResponse({ STATUS_CODE: 405, MESSAGE: "Sem dados" });

      const result = await apiProtheus.execute.project.list({
        tokenProtheus: TOKEN,
      });

      expect(result).toEqual({ OBJECTS: [] });
    });

    test("HTTP 405 retorna lista vazia", async () => {
      mockProtheusResponse({}, 405);

      const result = await apiProtheus.execute.project.list({
        tokenProtheus: TOKEN,
      });

      expect(result).toEqual({ OBJECTS: [] });
    });
  });

  describe("transferência com projeto", () => {
    test("transfer.process.read envia project na query", async () => {
      mockProtheusResponse({ OBJECTS: [] });

      await apiProtheus.execute.transfer.process.read({
        tokenProtheus: TOKEN,
        params: "CA",
        projectId: PROJECT_ID,
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/transfer?process=CA&project=${PROJECT_ID}`,
      );
    });

    test("transfer.process.read sem projeto lança ValidationError sem chamar o Protheus", async () => {
      const error = await apiProtheus.execute.transfer.process
        .read({ tokenProtheus: TOKEN, params: "CA" })
        .catch((e) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe("Projeto ativo não informado");
      expect(global.fetch).not.toHaveBeenCalled();
    });

    test("transfer.process.read com id inválido lança ValidationError", async () => {
      const error = await apiProtheus.execute.transfer.process
        .read({ tokenProtheus: TOKEN, params: "CA", projectId: "a b" })
        .catch((e) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe("Identificador de projeto inválido.");
      expect(global.fetch).not.toHaveBeenCalled();
    });

    test("transfer.component.read envia project na query", async () => {
      mockProtheusResponse({ OBJECTS: [] });

      await apiProtheus.execute.transfer.component.read({
        tokenProtheus: TOKEN,
        projectId: "PRJ.1_2-x",
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/componente?process=CA&project=PRJ.1_2-x`,
      );
    });

    test("transfer.process.create envia project no corpo", async () => {
      mockProtheusResponse({ STATUS_CODE: 201, MESSAGE: "ok" });

      await apiProtheus.execute.transfer.process.create({
        data: { spools: ["SP1"] },
        tokenProtheus: TOKEN,
        projectId: PROJECT_ID,
      });

      const [, options] = global.fetch.mock.calls[0];
      expect(JSON.parse(options.body)).toEqual({
        spools: ["SP1"],
        project: PROJECT_ID,
      });
    });

    test("transfer.component.create envia project no corpo", async () => {
      mockProtheusResponse({ STATUS_CODE: 201, MESSAGE: "ok" });

      await apiProtheus.execute.transfer.component.create({
        data: { componentes: [] },
        tokenProtheus: TOKEN,
        projectId: PROJECT_ID,
      });

      const [, options] = global.fetch.mock.calls[0];
      expect(JSON.parse(options.body).project).toBe(PROJECT_ID);
    });

    test("create de transferência sem projeto lança ValidationError sem chamar o Protheus", async () => {
      await expect(
        apiProtheus.execute.transfer.process.create({
          data: { spools: ["SP1"] },
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(global.fetch).not.toHaveBeenCalled();
    });

    test("create de transferência com STATUS_CODE 400 no corpo lança ValidationError", async () => {
      mockProtheusResponse({ STATUS_CODE: 400, MESSAGE: "Sem projeto" });

      await expect(
        apiProtheus.execute.transfer.process.create({
          data: { spools: ["SP1"] },
          tokenProtheus: TOKEN,
          projectId: PROJECT_ID,
        }),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("rotas de spool e componente com projeto", () => {
    test.each([
      [
        "boilermaking.read",
        () =>
          apiProtheus.execute.boilermaking.read({
            tokenProtheus: TOKEN,
            projectId: PROJECT_ID,
          }),
        `wsrastreio/lista?sigla=CA&project=${PROJECT_ID}`,
      ],
      [
        "boilermaking.find",
        () =>
          apiProtheus.execute.boilermaking.find({
            tokenProtheus: TOKEN,
            params: "SP1",
            projectId: PROJECT_ID,
          }),
        `wsrastreio/id?spool=SP1&project=${PROJECT_ID}`,
      ],
      [
        "component.find",
        () =>
          apiProtheus.execute.component.find({
            tokenProtheus: TOKEN,
            params: "FLW1",
            projectId: PROJECT_ID,
          }),
        `wsrastreio/product?ccodpro=FLW1&project=${PROJECT_ID}`,
      ],
    ])("%s envia project na query", async (_, run, path) => {
      mockProtheusResponse({ OBJECTS: [] });

      await run();

      expect(global.fetch.mock.calls[0][0]).toBe(`${BASE_URL}/${path}`);
    });

    test("boilermaking.create envia project no corpo", async () => {
      mockProtheusResponse({ STATUS_CODE: 201, MESSAGE: "ok" });

      await apiProtheus.execute.boilermaking.create({
        data: { codigo: "SP1" },
        tokenProtheus: TOKEN,
        projectId: PROJECT_ID,
      });

      const [, options] = global.fetch.mock.calls[0];
      expect(JSON.parse(options.body)).toEqual({
        codigo: "SP1",
        project: PROJECT_ID,
      });
    });

    test("coating.read sem projeto lança ValidationError sem chamar o Protheus", async () => {
      await expect(
        apiProtheus.execute.coating.read({ tokenProtheus: TOKEN }),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(global.fetch).not.toHaveBeenCalled();
    });

    test("HTTP 404 lança NotFoundError com a MESSAGE do Protheus", async () => {
      mockProtheusResponse({ MESSAGE: "ERROR ao buscar registro" }, 404);

      const error = await apiProtheus.execute.painting
        .find({ tokenProtheus: TOKEN, params: "SP1", projectId: PROJECT_ID })
        .catch((e) => e);

      expect(error).toBeInstanceOf(NotFoundError);
      expect(error.message).toContain("ERROR ao buscar registro");
    });

    test("STATUS_CODE 405 no corpo retorna OBJECTS vazio", async () => {
      mockProtheusResponse({ STATUS_CODE: 405, MESSAGE: "Sem dados" });

      const result = await apiProtheus.execute.coating.read({
        tokenProtheus: TOKEN,
        projectId: PROJECT_ID,
      });

      expect(result).toEqual({ OBJECTS: [] });
    });
  });

  describe("session.create", () => {
    test("repassa ACCESS_TOKEN do corpo sem normalizar", async () => {
      mockProtheusResponse({ ACCESS_TOKEN: "abc", STATUS_CODE: 200 });

      const result = await apiProtheus.execute.session.create({
        data: { username: "u", password: "p" },
      });

      expect(result).toEqual({ ACCESS_TOKEN: "abc", STATUS_CODE: 200 });
    });

    test("Keeps safe characters literal and encodes unsafe ones", async () => {
      mockProtheusResponse({ ACCESS_TOKEN: "abc", STATUS_CODE: 200 });

      await apiProtheus.execute.session.create({
        data: SPECIAL_PASSWORD_USER,
      });

      const [url] = global.fetch.mock.calls[0];
      expect(url).toBe(
        `${BASE_URL}/api/oauth2/v1/token?username=user.special-chars` +
          "&password=S3nh@-Esp.2026%2B1%232%263%254%3D5%2F6%3F7!'()*:$_;,~%20fim",
      );
      expect(url).not.toContain("%40");
      expect(url).not.toContain("+");
    });

    test("Masks password in FETCH log", async () => {
      mockProtheusResponse({ ACCESS_TOKEN: "abc", STATUS_CODE: 200 });

      await apiProtheus.execute.session.create({
        data: SPECIAL_PASSWORD_USER,
      });

      const logged = console.log.mock.calls.flat().join("\n");
      expect(logged).toContain("[FETCH]");
      expect(logged).toContain("password=***");
      expect(logged).not.toContain(SPECIAL_PASSWORD_USER.password);
      expect(logged).not.toContain("S3nh");
    });

    test("Throws UnauthorizedError on HTTP 400 invalid_grant", async () => {
      mockProtheusResponse(
        { error: "invalid_grant", error_description: "Invalid credentials" },
        400,
      );

      await expect(
        apiProtheus.execute.session.create({
          data: { username: "u", password: "p" },
        }),
      ).rejects.toBeInstanceOf(UnauthorizedError);
    });

    test("Throws UnauthorizedError on HTTP 401 invalid_grant", async () => {
      mockProtheusResponse({ CODE: 401, MESSAGE: "invalid_grant" }, 401);

      await expect(
        apiProtheus.execute.session.create({
          data: { username: "u", password: "p" },
        }),
      ).rejects.toBeInstanceOf(UnauthorizedError);
    });

    test("Keeps ValidationError on HTTP 400 in other routes", async () => {
      mockProtheusResponse({ MESSAGE: "bad request" }, 400);

      await expect(
        apiProtheus.execute.project.list({ tokenProtheus: TOKEN }),
      ).rejects.toBeInstanceOf(ValidationError);
    });
  });
});
