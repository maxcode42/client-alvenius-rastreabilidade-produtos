import { version as uuidVersion } from "uuid";
import setCookieParser from "set-cookie-parser";

import orchestrator from "tests/orchestrator";

import { STATUS_CODE } from "types/status-code";

import password from "models/password";
import session from "models/session";
import user from "models/user";

const PATH_URL = "/api/v1/users";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST '/api/v1/users'", () => {
  describe("Default user", () => {
    test("With unique and valid data", async () => {
      const authenticatedUser = await orchestrator.createUser({
        username: "admin user post",
        password: "senhaTest123",
      });
      const objectSession = await orchestrator.createSession(
        authenticatedUser.id,
      );

      const objectUser = {
        username: "new user",
        password: "senhaTest123",
      };

      const response = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "POST",
        object: objectUser,
        token: objectSession.token,
      });

      expect(response.status).toBe(STATUS_CODE.CREATE);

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
        id: responseBody.id,
        username: objectUser.username,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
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

      const userInDatabase = await user.findOnByUsername(objectUser.username);

      const currectPasswordMatch = await password.compare(
        objectUser.password,
        userInDatabase.password,
      );

      expect(currectPasswordMatch).toBe(true);

      const incorrectPasswordMatch = await password.compare(
        "senhaErrada",
        objectUser.password,
      );

      expect(incorrectPasswordMatch).toBe(false);
    });

    test("With duplicated `username`", async () => {
      const authenticatedUser = await orchestrator.createUser({
        username: "admin user duplicated",
        password: "senhaTest123",
      });
      const objectSession = await orchestrator.createSession(
        authenticatedUser.id,
      );

      const objectUser_01 = {
        username: "new user duplicated",
        password: "senhaTest123",
      };

      const objectUser_02 = {
        username: "New User Duplicated",
        password: "senhaTest123",
      };

      const response_01 = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "POST",
        object: objectUser_01,
        token: objectSession.token,
      });

      expect(response_01.status).toBe(STATUS_CODE.CREATE);

      const response_02 = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "POST",
        object: objectUser_02,
        token: objectSession.token,
      });

      expect(response_02.status).toBe(STATUS_CODE.BAD_REQUEST);

      const response_02_Body = await response_02.json();

      expect(response_02_Body).toEqual({
        name: "ValidationError",
        message: "Username informado já cadastrado no sistema.",
        action: "Utilize outro username para realizar está operação.",
        status_code: STATUS_CODE.BAD_REQUEST,
      });
    });
  });

  describe("Anonymous user", () => {
    test("Without valid session", async () => {
      const response = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "POST",
        object: {
          username: "anonymous user",
          password: "senhaTest123",
        },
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
