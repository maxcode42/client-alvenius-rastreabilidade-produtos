import orchestrator from "tests/orchestrator";

import { STATUS_CODE } from "types/status-code";

const BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";
const PATH_URL = "/api/v1/status";
const TARGET_URL = `${BASE_URL}${PATH_URL}`;

const ALLOWED_ORIGIN = "http://localhost:3000";
const DISALLOWED_ORIGIN = "https://evil.example.com";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("CORS '/api/v1/status'", () => {
  describe("Allowed origin", () => {
    test("OPTIONS preflight returns 204 and expected CORS headers", async () => {
      const response = await fetch(TARGET_URL, {
        method: "OPTIONS",
        headers: {
          Origin: ALLOWED_ORIGIN,
        },
      });

      expect(response.status).toBe(204);
      expect(response.headers.get("access-control-allow-origin")).toBe(
        ALLOWED_ORIGIN,
      );
      expect(response.headers.get("access-control-allow-credentials")).toBe(
        "true",
      );

      const allowMethods = response.headers.get("access-control-allow-methods");
      expect(allowMethods).toContain("GET");
      expect(allowMethods).toContain("POST");
      expect(allowMethods).toContain("PUT");
      expect(allowMethods).toContain("PATCH");
      expect(allowMethods).toContain("DELETE");
      expect(allowMethods).toContain("OPTIONS");

      const allowHeaders = response.headers.get("access-control-allow-headers");
      expect(allowHeaders).toContain("Content-Type");
      expect(allowHeaders).toContain("Authorization");
      expect(allowHeaders).toContain("X-Requested-With");

      expect(response.headers.get("vary")).toContain("Origin");
    });

    test("GET returns 200 and expected CORS headers", async () => {
      const response = await fetch(TARGET_URL, {
        method: "GET",
        headers: {
          Origin: ALLOWED_ORIGIN,
        },
      });

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(response.headers.get("access-control-allow-origin")).toBe(
        ALLOWED_ORIGIN,
      );
      expect(response.headers.get("access-control-allow-credentials")).toBe(
        "true",
      );
      expect(response.headers.get("vary")).toContain("Origin");
    });
  });

  describe("Disallowed origin", () => {
    test("OPTIONS returns 403 and does not expose Access-Control-Allow-Origin", async () => {
      const response = await fetch(TARGET_URL, {
        method: "OPTIONS",
        headers: {
          Origin: DISALLOWED_ORIGIN,
        },
      });

      expect(response.status).toBe(403);
      expect(response.headers.get("access-control-allow-origin")).toBeNull();
    });

    test("GET returns 403 and does not expose Access-Control-Allow-Origin", async () => {
      const response = await fetch(TARGET_URL, {
        method: "GET",
        headers: {
          Origin: DISALLOWED_ORIGIN,
        },
      });

      expect(response.status).toBe(403);
      expect(response.headers.get("access-control-allow-origin")).toBeNull();
    });
  });
});
