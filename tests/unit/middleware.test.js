import { NextResponse } from "next/server";

import webserver from "infra/webserver";
import { middleware } from "middleware";

function createRequest(pathname, { method = "GET", origin } = {}) {
  const headers = new Headers();

  if (origin !== undefined) {
    headers.set("origin", origin);
  }

  const url = `http://localhost:3000${pathname}`;

  return {
    method,
    url,
    nextUrl: { pathname },
    headers,
  };
}

describe("middleware", () => {
  const ORIGINAL_APP_ENV = process.env.NEXT_PUBLIC_APP_ENVIRONMENT;

  afterEach(() => {
    jest.restoreAllMocks();

    if (ORIGINAL_APP_ENV === undefined) {
      delete process.env.NEXT_PUBLIC_APP_ENVIRONMENT;
    } else {
      process.env.NEXT_PUBLIC_APP_ENVIRONMENT = ORIGINAL_APP_ENV;
    }
  });

  describe("maintenance mode active", () => {
    test.each(["true", " TRUE "])(
      "blocks /api/v1/users and /api/v1/sessions with 503 ServiceError when NEXT_PUBLIC_APP_ENVIRONMENT=%j",
      async (envValue) => {
        process.env.NEXT_PUBLIC_APP_ENVIRONMENT = envValue;

        for (const pathname of ["/api/v1/users", "/api/v1/sessions"]) {
          const response = middleware(createRequest(pathname));

          expect(response.status).toBe(503);
          const body = await response.json();
          expect(body).toEqual({
            name: "ServiceError",
            message: "Sistema em manutenção. Tente novamente mais tarde.",
            action: "Aguarde a conclusão da manutenção e tente novamente.",
            status_code: 503,
          });
        }
      },
    );

    test("keeps /api/v1/status accessible via NextResponse.next() during maintenance", () => {
      process.env.NEXT_PUBLIC_APP_ENVIRONMENT = "true";
      const nextSpy = jest.spyOn(NextResponse, "next");

      const response = middleware(createRequest("/api/v1/status"));

      expect(nextSpy).toHaveBeenCalledTimes(1);
      expect(response.status).not.toBe(503);
      expect(response.headers.get("x-middleware-next")).toBe("1");
      expect(response.headers.get("Vary")).toBe("Origin");
    });
  });

  describe("maintenance mode inactive", () => {
    test("allows /api/v1/users when NEXT_PUBLIC_APP_ENVIRONMENT is 'false'", () => {
      process.env.NEXT_PUBLIC_APP_ENVIRONMENT = "false";
      const nextSpy = jest.spyOn(NextResponse, "next");

      const response = middleware(createRequest("/api/v1/users"));

      expect(nextSpy).toHaveBeenCalledTimes(1);
      expect(response.status).not.toBe(503);
      expect(response.headers.get("x-middleware-next")).toBe("1");
    });

    test("allows /api/v1/users when NEXT_PUBLIC_APP_ENVIRONMENT is absent", () => {
      delete process.env.NEXT_PUBLIC_APP_ENVIRONMENT;
      const nextSpy = jest.spyOn(NextResponse, "next");

      const response = middleware(createRequest("/api/v1/users"));

      expect(nextSpy).toHaveBeenCalledTimes(1);
      expect(response.status).not.toBe(503);
      expect(response.headers.get("x-middleware-next")).toBe("1");
    });
  });

  describe("CORS preservation during maintenance mode", () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APP_ENVIRONMENT = "true";
    });

    test("returns 403 for unauthorized origin even in maintenance mode", async () => {
      const response = middleware(
        createRequest("/api/v1/users", {
          origin: "https://unauthorized.example.com",
        }),
      );

      expect(response.status).toBe(403);
      const body = await response.json();
      expect(body).toEqual({
        name: "ForbiddenError",
        message: "Origem não autorizada.",
        action: "Verifique a configuração de CORS do servidor.",
        status_code: 403,
      });
      expect(response.headers.get("Vary")).toBe("Origin");
      expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
    });

    test("returns 204 for OPTIONS preflight even in maintenance mode", () => {
      const allowedOrigin = webserver.origin;
      expect(allowedOrigin).toBeTruthy();

      const response = middleware(
        createRequest("/api/v1/users", {
          method: "OPTIONS",
          origin: allowedOrigin,
        }),
      );

      expect(response.status).toBe(204);
      expect(response.headers.get("Vary")).toBe("Origin");
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
        allowedOrigin.replace(/\/+$/, ""),
      );
      expect(response.headers.get("Access-Control-Allow-Credentials")).toBe(
        "true",
      );
    });
  });
});
