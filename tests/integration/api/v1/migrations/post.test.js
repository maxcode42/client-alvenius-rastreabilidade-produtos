import setCookieParser from "set-cookie-parser";

import orchestrator from "tests/orchestrator";
import session from "models/session";

import { STATUS_CODE } from "types/status-code";

const PATH_URL = "/api/v1/migrations";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST '/api/v1/migrations'", () => {
  describe("Default user", () => {
    describe("Running pending migrations", () => {
      test("With valid session", async () => {
        const createUser = await orchestrator.createUser({
          username: "migration post user",
          password: "senhaTest123",
        });
        const objectSession = await orchestrator.createSession(createUser.id);

        const response = await orchestrator.fetchToExecute({
          path: PATH_URL,
          method: "POST",
          token: objectSession.token,
        });

        expect(response.status).toBe(STATUS_CODE.SUCCESS);

        const cacheControl = response.headers.get("Cache-Control");
        expect(cacheControl).toBe(
          "no-store, no-cache, max-age=0, must-revalidate",
        );

        const responseBody = await response.json();

        expect(Array.isArray(responseBody)).toBe(true);
        expect(responseBody.length).toBe(0);

        const parsedSetCookie = setCookieParser(response, {
          map: true,
        });

        expect(parsedSetCookie[process.env.COOKIE_NAME]).toEqual({
          maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
          name: process.env.COOKIE_NAME,
          value: objectSession.token,
          httpOnly: true,
          path: "/",
        });
      });
    });
  });

  describe("Anonymous user", () => {
    test("Without valid session", async () => {
      const response = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "POST",
      });

      expect(response.status).toBe(STATUS_CODE.UNAUTHORIZED);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui uma sessão ativa.",
        action: "Verifique se esse usuário esta logado e tente novamente.",
        status_code: STATUS_CODE.UNAUTHORIZED,
      });

      const parsedSetCookie = setCookieParser(response, {
        map: true,
      });

      expect(parsedSetCookie[process.env.COOKIE_NAME]).toEqual({
        name: process.env.COOKIE_NAME,
        value: "invalid",
        maxAge: -1,
        path: "/",
        httpOnly: true,
      });
    });
  });
});
