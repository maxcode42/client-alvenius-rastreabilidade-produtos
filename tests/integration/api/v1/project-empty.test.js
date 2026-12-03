import orchestrator from "tests/orchestrator";

import { STATUS_CODE } from "types/status-code";

const EMPTY_PROJECT = "PRJ-VAZIO";

let token;

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  token = (await orchestrator.createAuth()).token;
});

function get(path, query = "") {
  return orchestrator.fetchToExecute({
    path: `${path}${query}`,
    method: "GET",
    token,
  });
}

describe("Projeto vazio (mock)", () => {
  test("aparece na lista de projetos", async () => {
    const response = await get("/api/v1/project");
    const body = await response.json();

    expect(response.status).toBe(STATUS_CODE.SUCCESS);
    expect(
      body.data.some(
        (p) => p.id === EMPTY_PROJECT && p.name === "Projeto Vazio",
      ),
    ).toBe(true);
  });

  test.each(["boilermaking", "coating", "painting"])(
    "GET '/api/v1/%s' retorna lista vazia",
    async (route) => {
      const response = await get(
        `/api/v1/${route}`,
        `?projectId=${EMPTY_PROJECT}`,
      );
      const body = await response.json();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(body.data).toEqual([]);
    },
  );

  test.each(["/api/v1/transfer/process/CA", "/api/v1/transfer/component"])(
    "GET '%s' retorna results vazio com os 5 status",
    async (path) => {
      const response = await get(path, `?projectId=${EMPTY_PROJECT}`);
      const body = await response.json();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(body.results).toEqual([]);
      expect(body.status_list.map((s) => s.acronym)).toEqual([
        "SC",
        "PV",
        "RO",
        "NF",
        "EM",
      ]);
      expect(body.total).toBe(0);
    },
  );
});
