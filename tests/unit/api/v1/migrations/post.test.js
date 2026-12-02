import { v4 as uuidv4 } from "uuid";
import setCookieParser from "set-cookie-parser";

import { STATUS_CODE } from "types/status-code";
import { UnauthorizedError } from "infra/errors";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";

const PATH_URL = "/api/v1/migrations";
const COOKIE_NAME = process.env.COOKIE_NAME;

afterEach(() => {
  jest.clearAllMocks();
});

const { migrator, session } = setupTest({
  models: {
    "models/migrator": ["runPendingMigrations"],
    "models/session": ["findOneValidByToken"],
  },
  spy: ["controller.setSessionCookie"],
});

describe("POST '/api/v1/migrations' (controller unit)", () => {
  let handler;

  beforeAll(() => {
    handler = require("pages/api/v1/migrations").default;
  });

  describe("Default user", () => {
    describe("Running pending migrations", () => {
      test("For the first time", async () => {
        const mockSession = {
          user_id: uuidv4(),
          token: uuidv4(),
        };

        const mockResponse = [
          { id: "003-add-index" },
          { id: "004-alter-table" },
        ];

        session.findOneValidByToken.mockResolvedValue(mockSession);
        migrator.runPendingMigrations.mockResolvedValue(mockResponse);

        const request = createRequest({
          path: PATH_URL,
          method: "POST",
          headers: {
            Cookie: `${COOKIE_NAME}=${mockSession.token}`,
          },
        });

        const response = createHttpMock();

        await response.execute(handler, request);

        expect(session.findOneValidByToken).toHaveBeenCalledWith(
          mockSession.token,
        );
        expect(response.status).toBe(STATUS_CODE.CREATE);

        const cacheControl = response.getHeader("Cache-Control");
        expect(cacheControl).toBe(
          "no-store, no-cache, max-age=0, must-revalidate",
        );

        const responseBody = await response.json();

        expect(Array.isArray(responseBody)).toBe(true);
        expect(responseBody.length).toBeGreaterThan(0);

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

      test("For the second time", async () => {
        const mockSession = {
          user_id: uuidv4(),
          token: uuidv4(),
        };

        const mockResponse = [];

        session.findOneValidByToken.mockResolvedValue(mockSession);
        migrator.runPendingMigrations.mockResolvedValue(mockResponse);

        const request = createRequest({
          path: PATH_URL,
          method: "POST",
          headers: {
            Cookie: `${COOKIE_NAME}=${mockSession.token}`,
          },
        });

        const response = createHttpMock();

        await response.execute(handler, request);

        expect(session.findOneValidByToken).toHaveBeenCalledWith(
          mockSession.token,
        );
        expect(response.status).toBe(STATUS_CODE.SUCCESS);

        const cacheControl = response.getHeader("Cache-Control");
        expect(cacheControl).toBe(
          "no-store, no-cache, max-age=0, must-revalidate",
        );

        const responseBody = await response.json();

        expect(Array.isArray(responseBody)).toBe(true);
        expect(responseBody.length).toBe(0);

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
        path: PATH_URL,
        method: "POST",
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(migrator.runPendingMigrations).not.toHaveBeenCalled();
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
