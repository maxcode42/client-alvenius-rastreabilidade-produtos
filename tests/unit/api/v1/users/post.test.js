import { v4 as uuidv4, version as uuidVersion } from "uuid";
import setCookieParser from "set-cookie-parser";

import { STATUS_CODE } from "types/status-code";
import { UnauthorizedError, ValidationError } from "infra/errors";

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
    "models/user": ["create"],
    "models/session": ["findOneValidByToken"],
  },
  spy: ["controller.setSessionCookie"],
});

describe("POST '/api/v1/users' (controller unit)", () => {
  let handler;

  beforeAll(() => {
    handler = require("pages/api/v1/users").default;
  });

  describe("Default user", () => {
    test("With unique and valid data", async () => {
      const objectUser = {
        username: "new user",
        password: "senhaTest123",
      };

      const mockSession = {
        user_id: uuidv4(),
        token: uuidv4(),
      };

      const mockResponse = {
        id: uuidv4(),
        username: "new user",
        password: "hashed-password",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      session.findOneValidByToken.mockResolvedValue(mockSession);
      user.create.mockResolvedValue(mockResponse);

      const request = createRequest({
        method: "POST",
        url: PATH_URL,
        headers: {
          Cookie: `${COOKIE_NAME}=${mockSession.token}`,
        },
        body: objectUser,
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(session.findOneValidByToken).toHaveBeenCalledWith(
        mockSession.token,
      );
      expect(user.create).toHaveBeenCalledWith(objectUser);
      expect(response.status).toBe(STATUS_CODE.CREATE);

      const cacheControl = response.getHeader("Cache-Control");
      expect(cacheControl).toBe(
        "no-store, no-cache, max-age=0, must-revalidate",
      );

      const responseBody = await response.json();

      expect(responseBody.id).not.toBeNaN();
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

    test("With duplicated `username`", async () => {
      const objectUser = {
        username: "new user",
        password: "senhaTest123",
      };

      const mockSession = {
        user_id: uuidv4(),
        token: uuidv4(),
      };

      const mockResponse = new ValidationError({
        message: "Username informado já cadastrado no sistema.",
        action: "Utilize outro username para realizar está operação.",
      });

      session.findOneValidByToken.mockResolvedValue(mockSession);
      user.create.mockRejectedValue(mockResponse);

      const request = createRequest({
        method: "POST",
        url: PATH_URL,
        headers: {
          Cookie: `${COOKIE_NAME}=${mockSession.token}`,
        },
        body: objectUser,
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(session.findOneValidByToken).toHaveBeenCalledWith(
        mockSession.token,
      );
      expect(user.create).toHaveBeenCalledWith(objectUser);
      expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Username informado já cadastrado no sistema.",
        action: "Utilize outro username para realizar está operação.",
        status_code: STATUS_CODE.BAD_REQUEST,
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
        method: "POST",
        url: PATH_URL,
        headers: {},
        body: {
          username: "new user",
          password: "senhaTest123",
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(user.create).not.toHaveBeenCalled();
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
