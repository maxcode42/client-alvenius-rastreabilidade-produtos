import { version as uuidVersion } from "uuid";
import setCookieParser from "set-cookie-parser";

import orchestrator from "tests/orchestrator";
import session from "models/session";

import { STATUS_CODE } from "types/status-code";

const PATH_URL = "/api/v1/users";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET '/api/v1/users/[username]'", () => {
  describe("Default user", () => {
    test("With case mismatch", async () => {
      const objectUser = {
        username: "new user Case Different",
        password: "senhaTest123",
      };

      const createUser = await orchestrator.createUser(objectUser);
      const objectSession = await orchestrator.createSession(createUser.id);

      const response = await orchestrator.fetchToExecute({
        path: `${PATH_URL}/${objectUser.username.toLowerCase()}`,
        method: "GET",
        token: objectSession.token,
      });

      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      const cacheControl = response.headers.get("Cache-Control");
      expect(cacheControl).toBe(
        "no-store, no-cache, max-age=0, must-revalidate",
      );

      const responseBody = await response.json();

      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
      expect(uuidVersion(responseBody.id)).toBe(
        Number(process.env.UUID_VERSION),
      );

      expect(responseBody).toEqual({
        id: createUser.id,
        username: createUser.username,
        created_at: createUser.created_at.toISOString(),
        updated_at: createUser.updated_at.toISOString(),
      });
      expect(responseBody).not.toHaveProperty("password");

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

    test("With exact case match", async () => {
      const objectUser = {
        username: "new user Same Case",
        password: "senhaTest123",
      };

      const createUser = await orchestrator.createUser(objectUser);
      const objectSession = await orchestrator.createSession(createUser.id);

      const response = await orchestrator.fetchToExecute({
        path: `${PATH_URL}/${objectUser.username}`,
        method: "GET",
        token: objectSession.token,
      });

      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      const cacheControl = response.headers.get("Cache-Control");
      expect(cacheControl).toBe(
        "no-store, no-cache, max-age=0, must-revalidate",
      );

      const responseBody = await response.json();

      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
      expect(uuidVersion(responseBody.id)).toBe(
        Number(process.env.UUID_VERSION),
      );

      expect(responseBody).toEqual({
        id: createUser.id,
        username: createUser.username,
        created_at: createUser.created_at.toISOString(),
        updated_at: createUser.updated_at.toISOString(),
      });
      expect(responseBody).not.toHaveProperty("password");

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

    test("With noneexistent username", async () => {
      const createUser = await orchestrator.createUser({
        username: "user searching nonexistent",
        password: "senhaTest123",
      });
      const objectSession = await orchestrator.createSession(createUser.id);

      const response = await orchestrator.fetchToExecute({
        path: `${PATH_URL}/new user inexistent`,
        method: "GET",
        token: objectSession.token,
      });

      expect(response.status).toBe(STATUS_CODE.NOT_FOUND);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "Username informado sem cadastrado no sistema.",
        action: "Utilize outro username para realizar o consulta no sistema.",
        status_code: STATUS_CODE.NOT_FOUND,
      });
    });

    test("With another user's username", async () => {
      const ownerUser = await orchestrator.createUser({
        username: "user owner",
        password: "senhaTest123",
      });
      const ownerSession = await orchestrator.createSession(ownerUser.id);

      const targetUser = await orchestrator.createUser({
        username: "user target",
        password: "senhaTest123",
      });

      const response = await orchestrator.fetchToExecute({
        path: `${PATH_URL}/${targetUser.username}`,
        method: "GET",
        token: ownerSession.token,
      });

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para acessar este recurso.",
        action: "Verifique se você está autenticado com o usuário correto.",
        status_code: 403,
      });
    });
  });

  describe("Anonymous user", () => {
    test("Without valid session", async () => {
      const targetUser = await orchestrator.createUser({
        username: "user anonymous target",
        password: "senhaTest123",
      });

      const response = await orchestrator.fetchToExecute({
        path: `${PATH_URL}/${targetUser.username}`,
        method: "GET",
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
