import setCookieParser from "set-cookie-parser";

import session from "models/session";
import orchestrator from "tests/orchestrator";

import { STATUS_CODE } from "types/status-code";

const PATH_URL = "/api/v1/register";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const objectDefaultRegister = {
  projectId: "PRJ-2026-0414",
  spool: {
    codigo: "SP041500345003",
    descricao: "CARRETEL FS+FF 20POL X 6,35 X 2961MM 150 PSI",
  },
  itens: [
    {
      codigo: "TJPLPL50K000311",
      fornecedor: "005436",
      fluxo: "teste tubo",
      descricao:
        "TUBO ASTM A134 PL 508MM X 6,30MM ASTM A 283 GRC DIMENSOES CONF.ASME B 36.10",
      quantidade: 1.32,
    },
    {
      codigo: "FLW21224113Z211",
      fornecedor: "005436",
      fluxo: "teste FS",
      descricao:
        "Flange solto, 20pol, face plana, dimensões conforme AWWA C 207 TAB.2 CLASSE D",
      quantidade: 1,
    },
  ],
};

describe("POST '/api/v1/register'", () => {
  describe("Default user", () => {
    test("With valid session and create registration", async () => {
      const objectRegister = objectDefaultRegister;
      const sessionAuth = await orchestrator.createAuth();

      const response = await orchestrator.fetchToExecute({
        method: "POST",
        path: PATH_URL,
        token: sessionAuth?.token,
        object: objectRegister,
      });

      expect(response.status).toEqual(STATUS_CODE.CREATE);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        status_code: STATUS_CODE.CREATE,
        message: "Registro importado com sucesso",
      });

      // VALIDA CACHE NAVEGADOR ESTÁ DESATIVADO
      const cacheControl = response.headers.get("Cache-control");

      expect(cacheControl).toBe(
        "no-store, no-cache, max-age=0, must-revalidate",
      );

      // Set-Cookie assertions
      const parsedSetCookie = setCookieParser(response, {
        map: true,
      });

      expect(parsedSetCookie[process.env.COOKIE_NAME]).toEqual({
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
        name: process.env.COOKIE_NAME,
        value: sessionAuth.token,
        httpOnly: true,
        path: "/",
      });
    });
  });

  describe("Without active project", () => {
    test("Returns 400 'Projeto ativo não informado'", async () => {
      const { projectId, ...objectWithoutProject } = objectDefaultRegister;
      const sessionAuth = await orchestrator.createAuth();

      const response = await orchestrator.fetchToExecute({
        method: "POST",
        path: PATH_URL,
        token: sessionAuth?.token,
        object: objectWithoutProject,
      });
      const responseBody = await response.json();

      expect(projectId).toBeDefined();
      expect(response.status).toEqual(STATUS_CODE.BAD_REQUEST);
      expect(responseBody.message).toBe("Projeto ativo não informado");
    });
  });
});
