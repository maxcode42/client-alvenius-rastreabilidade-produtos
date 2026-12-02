import { STATUS_CODE } from "types/status-code";
import api from "infra/provider/api-web";

jest.mock("auth/auth-events", () => ({
  dispatchUnauthorized: jest.fn(),
  dispatchServiceUnavailable: jest.fn(),
  AUTH_EVENTS: {
    UNAUTHORIZED: "unauthorized",
    SERVICE_UNAVAILABLE: "service_unavailable",
  },
}));

describe("api-web provider", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("handleSend with 503 Service Unavailable", () => {
    test("should dispatch SERVICE_UNAVAILABLE event with response body when fetch returns 503", async () => {
      const { dispatchServiceUnavailable } = require("auth/auth-events");
      const responseBody = {
        action: "Session create failed",
        message: "Protheus server unavailable",
      };

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SERVICE_UNAVAILABLE,
        json: jest.fn().mockResolvedValueOnce(responseBody),
      });

      await api.execute.session.create({
        data: { username: "test", password: "password123" },
      });

      expect(dispatchServiceUnavailable).toHaveBeenCalledWith(responseBody);
      expect(dispatchServiceUnavailable).toHaveBeenCalledTimes(1);
    });

    test("should dispatch SERVICE_UNAVAILABLE event with empty response body when fetch returns 503", async () => {
      const { dispatchServiceUnavailable } = require("auth/auth-events");

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SERVICE_UNAVAILABLE,
        json: jest.fn().mockResolvedValueOnce({}),
      });

      await api.execute.user.read();

      expect(dispatchServiceUnavailable).toHaveBeenCalledWith({});
      expect(dispatchServiceUnavailable).toHaveBeenCalledTimes(1);
    });

    test("should dispatch SERVICE_UNAVAILABLE even when response json() fails", async () => {
      const { dispatchServiceUnavailable } = require("auth/auth-events");

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SERVICE_UNAVAILABLE,
        json: jest.fn().mockRejectedValueOnce(new Error("Invalid JSON")),
      });

      await api.execute.user.read();

      expect(dispatchServiceUnavailable).toHaveBeenCalledWith({});
      expect(dispatchServiceUnavailable).toHaveBeenCalledTimes(1);
    });
  });

  describe("handleSend with non-503 status codes", () => {
    test("should not dispatch SERVICE_UNAVAILABLE for 200 success response", async () => {
      const { dispatchServiceUnavailable } = require("auth/auth-events");
      const responseBody = { id: "user-123", username: "testuser" };

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SUCCESS,
        json: jest.fn().mockResolvedValueOnce(responseBody),
      });

      const result = await api.execute.user.read();

      expect(dispatchServiceUnavailable).not.toHaveBeenCalled();
      expect(result).toEqual(responseBody);
    });

    test("should not dispatch SERVICE_UNAVAILABLE for 401 unauthorized response", async () => {
      const { dispatchServiceUnavailable } = require("auth/auth-events");
      const responseBody = { message: "Unauthorized" };

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.UNAUTHORIZED,
        json: jest.fn().mockResolvedValueOnce(responseBody),
      });

      await api.execute.user.read();

      expect(dispatchServiceUnavailable).not.toHaveBeenCalled();
    });

    test("should not dispatch SERVICE_UNAVAILABLE for 500 server error response", async () => {
      const { dispatchServiceUnavailable } = require("auth/auth-events");
      const responseBody = { message: "Internal Server Error" };

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SERVER_ERROR,
        json: jest.fn().mockResolvedValueOnce(responseBody),
      });

      await api.execute.user.read();

      expect(dispatchServiceUnavailable).not.toHaveBeenCalled();
    });

    test("should not dispatch SERVICE_UNAVAILABLE for 400 bad request response", async () => {
      const { dispatchServiceUnavailable } = require("auth/auth-events");
      const responseBody = { message: "Bad Request" };

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.BAD_REQUEST,
        json: jest.fn().mockResolvedValueOnce(responseBody),
      });

      await api.execute.user.read();

      expect(dispatchServiceUnavailable).not.toHaveBeenCalled();
    });
  });

  describe("handleSend with 401 Unauthorized", () => {
    test("should dispatch UNAUTHORIZED event when fetch returns 401", async () => {
      const { dispatchUnauthorized } = require("auth/auth-events");
      const responseBody = { message: "Unauthorized" };

      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.UNAUTHORIZED,
        json: jest.fn().mockResolvedValueOnce(responseBody),
      });

      await api.execute.user.read();

      expect(dispatchUnauthorized).toHaveBeenCalledTimes(1);
    });
  });

  describe("API endpoint methods", () => {
    test("should call session.create with correct path and method", async () => {
      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SUCCESS,
        json: jest.fn().mockResolvedValueOnce({ token: "abc123" }),
      });

      const data = { username: "test", password: "password123" };
      await api.execute.session.create({ data });

      expect(global.fetch).toHaveBeenCalledWith(
        "/api/v1/sessions",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }),
      );
    });

    test("should call user.read with correct path and method", async () => {
      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SUCCESS,
        json: jest.fn().mockResolvedValueOnce({ id: "123" }),
      });

      await api.execute.user.read();

      expect(global.fetch).toHaveBeenCalledWith(
        "/api/v1/user",
        expect.objectContaining({
          method: "GET",
          headers: { "Content-Type": "application/json" },
          body: null,
        }),
      );
    });

    test("should call session.delete with correct path and method", async () => {
      global.fetch.mockResolvedValueOnce({
        status: STATUS_CODE.SUCCESS,
        json: jest.fn().mockResolvedValueOnce({}),
      });

      await api.execute.session.delete();

      expect(global.fetch).toHaveBeenCalledWith(
        "/api/v1/sessions",
        expect.objectContaining({
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: null,
        }),
      );
    });
  });
});
