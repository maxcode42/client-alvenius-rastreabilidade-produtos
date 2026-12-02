import { v4 as uuidv4 } from "uuid";
import setCookieParser from "set-cookie-parser";

import migrator from "models/migrator";
import database from "infra/database";
import { runner as migrationRunner } from "node-pg-migrate";

import { STATUS_CODE } from "types/status-code";
import { UnauthorizedError } from "infra/errors";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";

jest.mock("node-pg-migrate", () => ({
  __esModule: true,
  runner: jest.fn(),
}));

jest.mock("infra/database", () => ({
  getNewClient: jest.fn(),
}));

const PATH_URL = "/api/v1/migrations";
const COOKIE_NAME = process.env.COOKIE_NAME;

const mockDbClient = {
  end: jest.fn(),
};

const { session } = setupTest({
  models: {
    "models/session": ["findOneValidByToken"],
  },
  spy: ["controller.setSessionCookie"],
});

beforeEach(() => {
  jest.clearAllMocks();

  database.getNewClient.mockResolvedValue(mockDbClient);

  migrationRunner.mockResolvedValue([
    { name: "migration-001" },
    { name: "migration-002" },
  ]);
});

describe("GET '/api/v1/migrations' (controller unit)", () => {
  let handler;

  beforeAll(() => {
    handler = require("pages/api/v1/migrations").default;
  });

  describe("Default user", () => {
    describe("Retrieving pending migrations", () => {
      test("Be greater than zero", async () => {
        const mockSession = {
          user_id: uuidv4(),
          token: uuidv4(),
        };

        session.findOneValidByToken.mockResolvedValue(mockSession);

        const request = createRequest({
          path: PATH_URL,
          method: "GET",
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

      test("Should always close db connection even if migration fails", async () => {
        database.getNewClient.mockResolvedValue(mockDbClient);

        migrationRunner.mockRejectedValueOnce(new Error("migration error"));

        await expect(migrator.listPendingMigrations()).rejects.toThrow(
          "migration error",
        );

        expect(mockDbClient.end).toHaveBeenCalledTimes(1);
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
        method: "GET",
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(database.getNewClient).not.toHaveBeenCalled();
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
