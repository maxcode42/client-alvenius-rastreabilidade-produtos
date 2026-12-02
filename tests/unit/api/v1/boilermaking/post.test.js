import { v4 as uuidv4 } from "uuid";
import setCookieParser from "set-cookie-parser";

import { NotFoundError, UnauthorizedError } from "infra/errors";
import { STATUS_CODE } from "types/status-code";

import { setupTest } from "tests/mocks/jest/setup-test";
import { createRequest } from "tests/mocks/api-web/helpers/http/create-request";
import { createHttpMock } from "tests/mocks/api-web/helpers/http/create-http-mock";

const PATH_URL = "/api/v1/boilermaking";
const COOKIE_NAME = process.env.COOKIE_NAME;

jest.spyOn(console, "error").mockImplementation(() => {});

afterEach(() => {
  jest.clearAllMocks();
});

const { session, boilermaking } = setupTest({
  models: {
    "models/boilermaking": ["create"],
    "models/session": ["findOneValidByToken"],
  },
  spy: ["controller.setSessionCookie"],
});

describe("POST '/api/v1/boilermaking' (controller unit)", () => {
  let handler;

  beforeAll(() => {
    handler = require("pages/api/v1/boilermaking").default;
  });

  describe("Default user", () => {
    test("With valid session and successful creation", async () => {
      const expiresAtMock = new Date(
        Date.now() + session.EXPIRATION_IN_MILLISECONDS,
      );

      const mockSession = {
        token_protheus: uuidv4(),
        token: uuidv4(),
        id: uuidv4(),
      };

      const mockResponseSession = {
        id: uuidv4(),
        token: uuidv4(),
        token_protheus: mockSession.token_protheus,
        user_id: mockSession.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        expires_at: expiresAtMock.toISOString(),
      };

      const boilermakingData = {
        codigo: uuidv4(),
        status: "EXEC",
        processo: "BM",
        conformidade: "N",
        reversivel: "N",
        disposicao_qualidade: "",
      };

      const mockResponseCreated = {
        status_code: STATUS_CODE.CREATE,
        message: "Registro importado com sucesso",
      };

      session.findOneValidByToken.mockResolvedValue(mockResponseSession);
      boilermaking.create.mockResolvedValue(mockResponseCreated);

      const request = createRequest({
        path: PATH_URL,
        method: "POST",
        body: boilermakingData,
        headers: {
          Cookie: `${COOKIE_NAME}=${mockResponseSession.token}`,
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(session.findOneValidByToken).toHaveBeenCalledWith(
        mockResponseSession.token,
      );
      expect(boilermaking.create).toHaveBeenCalledWith(
        boilermakingData,
        mockResponseSession.token_protheus,
      );

      expect(response.status).toBe(STATUS_CODE.CREATE);

      const responseBody = await response.json();

      expect(responseBody).toEqual(mockResponseCreated);

      const cacheControl = response.headers.get("Cache-control");

      expect(cacheControl).toBe(
        "no-store, no-cache, max-age=0, must-revalidate",
      );

      const parsedSetCookie = setCookieParser(response, {
        map: true,
      });

      expect(parsedSetCookie[COOKIE_NAME]).toEqual({
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
        name: COOKIE_NAME,
        value: mockResponseSession.token,
        httpOnly: true,
        path: "/",
      });
    });

    test("With valid session but invalid process and returns NotFoundError", async () => {
      const mockSession = {
        id: uuidv4(),
        token: uuidv4(),
        token_protheus: uuidv4(),
      };

      const boilermakingData = {
        codigo: uuidv4(),
        status: "EXEC",
        processo: "IV",
        conformidade: "N",
        reversivel: "N",
        disposicao_qualidade: "",
      };

      session.findOneValidByToken.mockResolvedValue(mockSession);
      boilermaking.create.mockRejectedValue(
        new NotFoundError({
          action: "Contate suporte tecnico.",
          message: "Um error interno inesperado ocorreu na request externa.",
        }),
      );

      const request = createRequest({
        path: PATH_URL,
        method: "POST",
        body: boilermakingData,
        headers: {
          Cookie: `${COOKIE_NAME}=${mockSession.token}`,
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(session.findOneValidByToken).toHaveBeenCalledWith(
        mockSession.token,
      );
      expect(boilermaking.create).toHaveBeenCalledWith(
        boilermakingData,
        mockSession.token_protheus,
      );

      expect(response.status).toBe(STATUS_CODE.NOT_FOUND);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        action: "Contate suporte tecnico.",
        status_code: STATUS_CODE.NOT_FOUND,
        message: "Um error interno inesperado ocorreu na request externa.",
      });
    });

    test("With nonexistent session", async () => {
      const nonexistent = uuidv4();

      const mockResponseUnauthorized = {
        name: "UnauthorizedError",
        action: "Verifique se esse usuário esta logado e tente novamente.",
        message: "Usuário não possui uma sessão ativa.",
        status_code: STATUS_CODE.UNAUTHORIZED,
      };

      session.findOneValidByToken.mockRejectedValue(
        new UnauthorizedError(mockResponseUnauthorized),
      );

      const boilermakingData = {
        codigo: uuidv4(),
        status: "EXEC",
        processo: "BM",
        conformidade: "N",
        reversivel: "N",
        disposicao_qualidade: "",
      };

      const request = createRequest({
        path: PATH_URL,
        method: "POST",
        body: boilermakingData,
        headers: {
          Cookie: `${COOKIE_NAME}=${nonexistent}`,
        },
      });

      const response = createHttpMock();

      await response.execute(handler, request);

      expect(session.findOneValidByToken).toHaveBeenCalledWith(nonexistent);
      expect(boilermaking.create).not.toHaveBeenCalled();

      expect(response.status).toBe(STATUS_CODE.UNAUTHORIZED);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui uma sessão ativa.",
        action: "Verifique se esse usuário esta logado e tente novamente.",
        status_code: STATUS_CODE.UNAUTHORIZED,
      });
    });
  });
});
