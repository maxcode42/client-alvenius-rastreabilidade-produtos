import setCookieParser from "set-cookie-parser";

import orchestrator from "tests/orchestrator";

import { STATUS_CODE } from "types/status-code";

const ROUTES = {
  boilermaking: "CA",
  coating: "RR",
  painting: "PI",
};

let sessionToken;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const responseSession = await orchestrator.fetchToExecute({
    path: "/api/v1/sessions",
    method: "POST",
    object: {
      username: process.env.USERNAME_TEST,
      password: process.env.PASSWORD_TEST,
    },
  });

  sessionToken = setCookieParser(responseSession, { map: true })[
    process.env.COOKIE_NAME
  ]?.value;
});

function get(route, query = "") {
  return orchestrator.fetchToExecute({
    path: `/api/v1/${route}${query}`,
    method: "GET",
    token: sessionToken,
  });
}

describe.each(Object.entries(ROUTES))(
  "GET '/api/v1/%s?projectId='",
  (route, acronym) => {
    test("sem projectId não filtra", async () => {
      const response = await get(route);
      const body = await response.json();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(body.data.some((i) => !i.project)).toBe(true);
      expect(body.data.some((i) => i.project?.id === "PRJ-2026-0427")).toBe(
        true,
      );
    });

    test("com projectId retorna só itens do projeto", async () => {
      const response = await get(route, "?projectId=PRJ-2026-0414");
      const body = await response.json();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(body.data.length).toBeGreaterThan(0);
      expect(
        body.data.every(
          (i) =>
            i.project?.id === "PRJ-2026-0414" && i.process_acronym === acronym,
        ),
      ).toBe(true);
    });

    test("projectId inválido retorna 400", async () => {
      const response = await get(route, "?projectId=PRJ%2F1%20x");

      expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);
    });
  },
);
