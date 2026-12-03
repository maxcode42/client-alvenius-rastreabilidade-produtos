import { NotFoundError, ServiceError, ValidationError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";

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
      const body = { objects: [{ ID: PROJECT_ID }] };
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
      mockProtheusResponse({ status: "NotAllowed", status_code: 405 });

      const result = await apiProtheus.execute.project.list({
        tokenProtheus: TOKEN,
      });

      expect(result).toEqual({ objects: [] });
    });
  });

  describe("project.find", () => {
    test("chama GET wsrastreio/project?id=<id>", async () => {
      mockProtheusResponse({ objects: [{ ID: PROJECT_ID }] });

      await apiProtheus.execute.project.find({
        params: PROJECT_ID,
        tokenProtheus: TOKEN,
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/project?id=${PROJECT_ID}`,
      );
    });

    test("aplica encodeURIComponent no id", async () => {
      mockProtheusResponse({ objects: [] });

      await apiProtheus.execute.project.find({
        params: "a b/c?d&e",
        tokenProtheus: TOKEN,
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/project?id=a%20b%2Fc%3Fd%26e`,
      );
    });

    test("404 no corpo lança NotFoundError sem retry", async () => {
      mockProtheusResponse({
        status: "NotFound",
        status_code: 404,
        message: "Projeto não encontrado",
      });

      await expect(
        apiProtheus.execute.project.find({
          params: PROJECT_ID,
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(NotFoundError);

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    test("400 no corpo lança ValidationError sem retry", async () => {
      mockProtheusResponse({
        status: "BadRequest",
        status_code: 400,
        message: "Projeto ativo não informado",
      });

      await expect(
        apiProtheus.execute.project.find({
          params: PROJECT_ID,
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    test("HTTP 400 lança ValidationError sem retry", async () => {
      mockProtheusResponse({ message: "Projeto inválido" }, 400);

      await expect(
        apiProtheus.execute.project.find({
          params: PROJECT_ID,
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    test("HTTP 503 lança ServiceError (503) sem retry", async () => {
      mockProtheusResponse({}, 503);

      const error = await apiProtheus.execute.project
        .find({ params: PROJECT_ID, tokenProtheus: TOKEN })
        .catch((e) => e);

      expect(error).toBeInstanceOf(ServiceError);
      expect(error.statusCode).toBe(503);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    test("falha de conexão lança ServiceError sem retry", async () => {
      global.fetch.mockRejectedValueOnce(new Error("ECONNREFUSED"));

      await expect(
        apiProtheus.execute.project.find({
          params: PROJECT_ID,
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(ServiceError);

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("project.items", () => {
    test("chama GET wsrastreio/project/items?id=<id> com encode", async () => {
      mockProtheusResponse({ objects: [] });

      await apiProtheus.execute.project.items({
        params: "PRJ 1/2",
        tokenProtheus: TOKEN,
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/project/items?id=PRJ%201%2F2`,
      );
    });

    test("404 lança NotFoundError e 503 lança ServiceError", async () => {
      mockProtheusResponse({ status_code: 404, message: "Não encontrado" });
      await expect(
        apiProtheus.execute.project.items({
          params: PROJECT_ID,
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(NotFoundError);

      mockProtheusResponse({}, 503);
      await expect(
        apiProtheus.execute.project.items({
          params: PROJECT_ID,
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(ServiceError);
    });
  });

  describe("transferência com projeto", () => {
    test("transfer.process.read envia projeto codificado", async () => {
      mockProtheusResponse({ objects: [] });

      await apiProtheus.execute.transfer.process.read({
        tokenProtheus: TOKEN,
        params: "CA",
        projectId: PROJECT_ID,
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/transfer?process=CA&projeto=${PROJECT_ID}`,
      );
    });

    test("transfer.process.read sem projeto mantém a URL atual", async () => {
      mockProtheusResponse({ objects: [] });

      await apiProtheus.execute.transfer.process.read({
        tokenProtheus: TOKEN,
        params: "CA",
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/transfer?process=CA`,
      );
    });

    test("transfer.component.read envia projeto codificado", async () => {
      mockProtheusResponse({ objects: [] });

      await apiProtheus.execute.transfer.component.read({
        tokenProtheus: TOKEN,
        projectId: "a b",
      });

      expect(global.fetch.mock.calls[0][0]).toBe(
        `${BASE_URL}/wsrastreio/componente?process=CA&projeto=a%20b`,
      );
    });

    test("create de transferência com 400 lança ValidationError", async () => {
      mockProtheusResponse({ status_code: 400, message: "Sem projeto" });

      await expect(
        apiProtheus.execute.transfer.process.create({
          data: { spools: ["SP1"], projeto: "" },
          tokenProtheus: TOKEN,
        }),
      ).rejects.toBeInstanceOf(ValidationError);

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });
});
