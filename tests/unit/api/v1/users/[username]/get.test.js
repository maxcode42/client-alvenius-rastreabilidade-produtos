import { v4 as uuidv4, version as uuidVersion } from "uuid";
import setCookieParser from "set-cookie-parser";

import { STATUS_CODE } from "types/status-code";
import { NotFoundError, UnauthorizedError } from "infra/errors";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";

const PATH_URL = "/api/v1/users";
const COOKIE_NAME = process.env.COOKIE_NAME;

afterEach(() => {
  jest.clearAllMocks();
});

const { user, session } = setupTest({
  models: {
    "models/user": ["findOnByUsername"],
    "models/session": ["findOneValidByToken"],
  },
  spy: ["controller.setSessionCookie"],
});

describe("GET '/api/v1/users/[username]' (controller unit)", () => {
  let handler;

  beforeAll(() => {
    handler = require("pages/api/v1/users/[username]").default;
  });

  describe("Default user", () => {
    test("With case mismatch", async () => {
      const userId = uuidv4();
      const objectUser = {
        username: "new user Case Different",
      };

      const mockSession = {
        user_id: userId,
        token: uuidv4(),
      };

      const mockResponse = {
        id: userId,
        username: "new user",
        password: "hashed-password",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      session.findOneValidByToken.mockResolvedValue(mockSession);
      user.findOnByUsername.mockResolvedValue(mockResponse);

      const request = createRequest({
        method: "GET",
        url: `${PATH_URL}/${objectUser.username.toLowerCase()}`,
        query: {
          username: objectUser.username.toLowerCase(),
        },
        headers: {
          Cookie: `${COOKIE_NAME}=${mockSession.token}`,
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(session.findOneValidByToken).toHaveBeenCalledWith(
        mockSession.token,
      );
      expect(user.findOnByUsername).toHaveBeenCalledWith(
        objectUser.username.toLowerCase(),
      );
      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      const cacheControl = response.getHeader("Cache-Control");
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
        id: mockResponse.id,
        username: mockResponse.username,
        created_at: mockResponse.created_at,
        updated_at: mockResponse.updated_at,
      });
      expect(responseBody).not.toHaveProperty("password");

      const parsedSetCookie = setCookieParser(
        response.getHeader("set-cookie"),
        { map: true },
      );

      expect(parsedSetCookie[COOKIE_NAME]).toEqual({
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
        name: COOKIE_NAME,
        value: mockSession.token,
        httpOnly: true,
        path: "/",
      });
    });

    test("With exact case match", async () => {
      const userId = uuidv4();
      const objectUser = {
        username: "new user Case Different",
      };

      const mockSession = {
        user_id: userId,
        token: uuidv4(),
      };

      const mockResponse = {
        id: userId,
        username: "new user",
        password: "hashed-password",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      session.findOneValidByToken.mockResolvedValue(mockSession);
      user.findOnByUsername.mockResolvedValue(mockResponse);

      const request = createRequest({
        method: "GET",
        url: `${PATH_URL}/${objectUser.username}`,
        query: {
          username: objectUser.username,
        },
        headers: {
          Cookie: `${COOKIE_NAME}=${mockSession.token}`,
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(session.findOneValidByToken).toHaveBeenCalledWith(
        mockSession.token,
      );
      expect(user.findOnByUsername).toHaveBeenCalledWith(objectUser.username);
      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      const cacheControl = response.getHeader("Cache-Control");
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
        id: mockResponse.id,
        username: mockResponse.username,
        created_at: mockResponse.created_at,
        updated_at: mockResponse.updated_at,
      });
      expect(responseBody).not.toHaveProperty("password");

      const parsedSetCookie = setCookieParser(
        response.getHeader("set-cookie"),
        { map: true },
      );

      expect(parsedSetCookie[COOKIE_NAME]).toEqual({
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
        name: COOKIE_NAME,
        value: mockSession.token,
        httpOnly: true,
        path: "/",
      });
    });

    test("With noneexistent username", async () => {
      const objectUser = {
        username: "new user inexistent",
      };

      const mockSession = {
        user_id: uuidv4(),
        token: uuidv4(),
      };

      const mockResponse = new NotFoundError({
        message: "Username informado sem cadastrado no sistema.",
        action: "Utilize outro username para realizar o consulta no sistema.",
      });

      session.findOneValidByToken.mockResolvedValue(mockSession);
      user.findOnByUsername.mockRejectedValue(mockResponse);

      const request = createRequest({
        method: "GET",
        url: `${PATH_URL}/${objectUser.username}`,
        query: {
          username: objectUser.username,
        },
        headers: {
          Cookie: `${COOKIE_NAME}=${mockSession.token}`,
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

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
      const objectUser = {
        username: "other user",
      };

      const mockSession = {
        user_id: uuidv4(),
        token: uuidv4(),
      };

      const mockResponse = {
        id: uuidv4(),
        username: objectUser.username,
        password: "hashed-password",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      session.findOneValidByToken.mockResolvedValue(mockSession);
      user.findOnByUsername.mockResolvedValue(mockResponse);

      const request = createRequest({
        method: "GET",
        url: `${PATH_URL}/${objectUser.username}`,
        query: {
          username: objectUser.username,
        },
        headers: {
          Cookie: `${COOKIE_NAME}=${mockSession.token}`,
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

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
      const mockError = new UnauthorizedError({
        message: "Usuário não possui uma sessão ativa.",
        action: "Verifique se esse usuário esta logado e tente novamente.",
      });

      session.findOneValidByToken.mockRejectedValue(mockError);

      const request = createRequest({
        method: "GET",
        url: `${PATH_URL}/some-user`,
        query: {
          username: "some-user",
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(user.findOnByUsername).not.toHaveBeenCalled();
      expect(response.status).toBe(STATUS_CODE.UNAUTHORIZED);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui uma sessão ativa.",
        action: "Verifique se esse usuário esta logado e tente novamente.",
        status_code: STATUS_CODE.UNAUTHORIZED,
      });

      const parsedSetCookie = setCookieParser(
        response.getHeader("set-cookie"),
        { map: true },
      );

      expect(parsedSetCookie[COOKIE_NAME]).toEqual({
        name: COOKIE_NAME,
        value: "invalid",
        maxAge: -1,
        path: "/",
        httpOnly: true,
      });
    });
  });
});
