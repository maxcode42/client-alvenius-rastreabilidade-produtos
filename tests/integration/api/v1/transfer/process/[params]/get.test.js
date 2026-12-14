import setCookieParser from "set-cookie-parser";

import orchestrator from "tests/orchestrator";
import session from "models/session";

import { STATUS_CODE } from "types/status-code";
import { PROCESS_FLOW } from "types/process-flow";

let responseSessionBody;
let PATH_URL;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  responseSessionBody = await orchestrator.createAuth();
});

describe("GET '/api/v1/transfer/process/[params]'", () => {
  describe("Default user", () => {
    test("With valid session and return list boilermaking", async () => {
      PATH_URL = `/api/v1/transfer/process/${PROCESS_FLOW.route.boilermaking.acronym}?projectId=PRJ-2026-0414`;

      const response = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "GET",
        token: responseSessionBody.token,
      });

      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      const responseBody = await response.json();

      expect(typeof responseBody).toBe("object");
      expect(Array.isArray(responseBody.status_list)).toBe(true);
      expect(Array.isArray(responseBody.results)).toBe(true);
      expect(responseBody.results.length).toBeGreaterThan(0);
      expect(
        responseBody.results.every(
          (i) => i.project?.id === "PRJ-2026-0414" && Array.isArray(i.codes),
        ),
      ).toBe(true);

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
        value: responseSessionBody.token,
        httpOnly: true,
        path: "/",
      });
    });
    test("With valid session and return list coating", async () => {
      PATH_URL = `/api/v1/transfer/process/${PROCESS_FLOW.route.coating.acronym}?projectId=PRJ-2026-0414`;

      const response = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "GET",
        token: responseSessionBody.token,
      });

      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      const responseBody = await response.json();

      expect(typeof responseBody).toBe("object");
      expect(Array.isArray(responseBody.status_list)).toBe(true);
      expect(Array.isArray(responseBody.results)).toBe(true);
      expect(responseBody.results.length).toBeGreaterThan(0);
      expect(
        responseBody.results.every(
          (i) => i.project?.id === "PRJ-2026-0414" && Array.isArray(i.codes),
        ),
      ).toBe(true);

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
        value: responseSessionBody.token,
        httpOnly: true,
        path: "/",
      });
    });
    test("With valid session and return list painting", async () => {
      PATH_URL = `/api/v1/transfer/process/${PROCESS_FLOW.route.painting.acronym}?projectId=PRJ-2026-0414`;

      const response = await orchestrator.fetchToExecute({
        path: PATH_URL,
        method: "GET",
        token: responseSessionBody.token,
      });

      expect(response.status).toBe(STATUS_CODE.SUCCESS);

      const responseBody = await response.json();

      expect(typeof responseBody).toBe("object");
      expect(Array.isArray(responseBody.status_list)).toBe(true);
      expect(Array.isArray(responseBody.results)).toBe(true);
      expect(responseBody.results.length).toBeGreaterThan(0);
      expect(
        responseBody.results.every(
          (i) => i.project?.id === "PRJ-2026-0414" && Array.isArray(i.codes),
        ),
      ).toBe(true);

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
        value: responseSessionBody.token,
        httpOnly: true,
        path: "/",
      });
    });
  });
});
