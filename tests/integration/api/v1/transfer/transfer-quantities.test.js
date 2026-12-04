import orchestrator from "tests/orchestrator";

import { STATUS_CODE } from "types/status-code";

const PROJECT_A = "PRJ-2026-0414";
const PROJECT_B = "PRJ-2026-0427";

const ROUTES = {
  "transfer/process/CA": {
    path: "/api/v1/transfer/process/CA",
    a: { SC: 1, PV: 1, RO: 1, NF: 1, EM: 2 },
    totalA: 6,
    b: { SC: 1, PV: 0, RO: 1, NF: 0, EM: 2 },
    totalB: 4,
  },
  "transfer/process/RR": {
    path: "/api/v1/transfer/process/RR",
    a: { SC: 1, PV: 0, RO: 1, NF: 1, EM: 1 },
    totalA: 4,
    b: { SC: 0, PV: 1, RO: 0, NF: 0, EM: 2 },
    totalB: 3,
  },
  "transfer/process/PI": {
    path: "/api/v1/transfer/process/PI",
    a: { SC: 0, PV: 1, RO: 0, NF: 1, EM: 2 },
    totalA: 4,
    b: { SC: 0, PV: 0, RO: 1, NF: 0, EM: 2 },
    totalB: 3,
  },
  "transfer/component": {
    path: "/api/v1/transfer/component",
    a: { SC: 1, PV: 1, RO: 0, NF: 1, EM: 2 },
    totalA: 5,
    b: { SC: 0, PV: 0, RO: 1, NF: 1, EM: 2 },
    totalB: 4,
  },
};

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

function byStatus(quantities) {
  return Object.fromEntries(
    quantities.map((q) => [q.status_acronym, q.quantity]),
  );
}

describe.each(Object.entries(ROUTES))(
  "GET '/api/v1/%s'",
  (_name, { path, a, b, totalA, totalB }) => {
    test("com projectId retorna quantities e total do projeto", async () => {
      const response = await get(path, `?projectId=${PROJECT_A}`);
      const body = await response.json();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(body.status_list.map((s) => s.acronym)).toEqual([
        "SC",
        "PV",
        "RO",
        "NF",
        "EM",
      ]);
      expect(body.total).toBe(body.results.length);
      expect(body.results.every((i) => i.project?.id === PROJECT_A)).toBe(true);
      expect(byStatus(body.quantities)).toEqual(a);
      expect(body.total).toBe(totalA);
    });

    test("outro projeto tem quantities próprias", async () => {
      const response = await get(path, `?projectId=${PROJECT_B}`);
      const body = await response.json();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(body.results.every((i) => i.project?.id === PROJECT_B)).toBe(true);
      expect(byStatus(body.quantities)).toEqual(b);
      expect(body.total).toBe(totalB);
    });

    test("projeto sem itens retorna lista vazia, total 0 e nenhuma quantidade", async () => {
      const response = await get(path, "?projectId=PRJ-2026-0450");
      const body = await response.json();

      expect(response.status).toBe(STATUS_CODE.SUCCESS);
      expect(body.results).toEqual([]);
      expect(body.total).toBe(0);
      expect(body.status_list.map((s) => s.acronym)).toEqual([
        "SC",
        "PV",
        "RO",
        "NF",
        "EM",
      ]);
      expect(body.quantities.map((q) => q.status_acronym)).toEqual([
        "SC",
        "PV",
        "RO",
        "NF",
        "EM",
      ]);
      expect(body.quantities.every((q) => q.quantity === 0)).toBe(true);
      expect(body.counters).toEqual({ inTransit: 0, completed: 0, total: 0 });
    });

    test("sem projectId retorna 400", async () => {
      const response = await get(path);

      expect(response.status).toBe(STATUS_CODE.BAD_REQUEST);
    });
  },
);
