import setCookieParser from "set-cookie-parser";

import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import session from "models/session";
import user from "models/user";
import { NotFoundError, UnauthorizedError } from "infra/errors";

import { STATUS_CODE } from "types/status-code";

const COOKIE_NAME = process.env.COOKIE_NAME;
const FORGED_TOKEN = "forged-invalid-session-token-9999";
const SPOOL_CODE = "SP041500345003";
const SENSITIVE_FIELDS = [
  "data",
  "token",
  "token_protheus",
  "password",
  "id",
  "username",
];

const UNAUTHORIZED_BODY = {
  name: "UnauthorizedError",
  message: "Usuário não possui uma sessão ativa.",
  action: "Verifique se esse usuário esta logado e tente novamente.",
  status_code: STATUS_CODE.UNAUTHORIZED,
};

const REGISTER_PAYLOAD = {
  spool: {
    codigo: SPOOL_CODE,
    descricao: "CARRETEL FS+FF 20POL X 6,35 X 2961MM 150 PSI",
  },
  itens: [
    {
      codigo: "TJPLPL50K000311",
      fornecedor: "005436",
      fluxo: "teste tubo",
      descricao:
        "TUBO ASTM A134 PL 508MM X 6,30MM ASTM A 283 GRC DIMENSOES CONF.ASME B 36.10",
      quantidade: 1.32,
    },
    {
      codigo: "FLW21224113Z211",
      fornecedor: "005436",
      fluxo: "teste FS",
      descricao:
        "Flange solto, 20pol, face plana, dimensões conforme AWWA C 207 TAB.2 CLASSE D",
      quantidade: 1,
    },
  ],
  projectId: "PRJ-001",
};

const PROCESS_PAYLOAD = { codigo: SPOOL_CODE, status: "EX" };

const TRANSFER_PAYLOAD = {
  codigo: SPOOL_CODE,
  fornecedor: "005436",
  status: "EX",
};

const BUSINESS_ROUTES = [
  {
    method: "POST",
    path: "/api/v1/users",
    body: { username: "attacker", password: "Password123!" },
  },
  { method: "GET", path: "/api/v1/users/admin" },
  { method: "GET", path: "/api/v1/migrations" },
  { method: "POST", path: "/api/v1/migrations" },
  { method: "GET", path: "/api/v1/project" },
  { method: "GET", path: "/api/v1/project/PRJ-001" },
  { method: "GET", path: "/api/v1/project/PRJ-001/items" },
  { method: "POST", path: "/api/v1/register", body: REGISTER_PAYLOAD },
  { method: "GET", path: "/api/v1/component/FLW21224113Z211" },
  { method: "GET", path: "/api/v1/supplier/boilermaking" },
  { method: "GET", path: "/api/v1/boilermaking" },
  { method: "POST", path: "/api/v1/boilermaking", body: PROCESS_PAYLOAD },
  { method: "GET", path: `/api/v1/boilermaking/${SPOOL_CODE}` },
  { method: "GET", path: "/api/v1/coating" },
  { method: "POST", path: "/api/v1/coating", body: PROCESS_PAYLOAD },
  { method: "GET", path: `/api/v1/coating/${SPOOL_CODE}` },
  { method: "GET", path: "/api/v1/painting" },
  { method: "POST", path: "/api/v1/painting", body: PROCESS_PAYLOAD },
  { method: "GET", path: `/api/v1/painting/${SPOOL_CODE}` },
  { method: "GET", path: "/api/v1/transfer/component" },
  {
    method: "POST",
    path: "/api/v1/transfer/component",
    body: TRANSFER_PAYLOAD,
  },
  { method: "GET", path: "/api/v1/transfer/process/boilermaking" },
  {
    method: "POST",
    path: "/api/v1/transfer/process/boilermaking",
    body: TRANSFER_PAYLOAD,
  },
  {
    method: "POST",
    path: "/api/v1/transfer/process/coating",
    body: TRANSFER_PAYLOAD,
  },
  {
    method: "POST",
    path: "/api/v1/transfer/process/painting",
    body: TRANSFER_PAYLOAD,
  },
];

const SESSION_ROUTES = [
  { method: "GET", path: "/api/v1/user" },
  { method: "DELETE", path: "/api/v1/sessions" },
];

const ALL_ROUTES = [...SESSION_ROUTES, ...BUSINESS_ROUTES];

const toCases = (routes) =>
  routes.map((route) => [`${route.method} ${route.path}`, route]);

let expiredToken;

async function request({ method, path, body }, { token, silentCheck } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (token) {
    headers.Cookie = `${COOKIE_NAME}=${token}`;
  }

  if (silentCheck) {
    headers["x-session-check"] = "1";
  }

  return await fetch(`${webserver.origin}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}

const CLEARED_SESSION_COOKIE = {
  name: COOKIE_NAME,
  value: "invalid",
  maxAge: -1,
  path: "/",
  httpOnly: true,
};

async function readResponse(response) {
  const body = await response.json();
  const parsedSetCookie = setCookieParser(response, { map: true });
  const leakedFields = SENSITIVE_FIELDS.filter((field) => field in body);

  return {
    status: response.status,
    body,
    leakedFields,
    cookie: parsedSetCookie[COOKIE_NAME],
  };
}

const ATTACK_VECTORS = [
  ["without cookie", () => undefined],
  ["with forged cookie", () => FORGED_TOKEN],
  ["with expired session", () => expiredToken],
];

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const createdUser = await orchestrator.createUser({
    username: "security_expired_user",
    password: "senhaTest123",
  });
  const createdSession = await orchestrator.createSession(createdUser.id);
  await session.expireById(createdSession.id);

  expiredToken = createdSession.token;
});

describe("Protected '/api/v1/**' routes without valid login", () => {
  test("Expired session fixture is rejected by the database", async () => {
    await expect(
      session.findOneValidByToken(expiredToken),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  describe.each(ATTACK_VECTORS)("Direct access %s", (_, getToken) => {
    test.each(toCases(ALL_ROUTES))("%s returns 401", async (_, route) => {
      const result = await readResponse(
        await request(route, { token: getToken() }),
      );

      expect(result.status).toBe(STATUS_CODE.UNAUTHORIZED);
      expect(result.body).toEqual(UNAUTHORIZED_BODY);
      expect(result.leakedFields).toEqual([]);
      expect(result.cookie).toEqual(CLEARED_SESSION_COOKIE);
    });
  });

  describe.each(ATTACK_VECTORS)(
    "Bypass attempt with 'x-session-check: 1' %s",
    (_, getToken) => {
      test.each(toCases(BUSINESS_ROUTES))(
        "%s still returns 401",
        async (_, route) => {
          const result = await readResponse(
            await request(route, { token: getToken(), silentCheck: true }),
          );

          expect(result.status).toBe(STATUS_CODE.UNAUTHORIZED);
          expect(result.body).toEqual(UNAUTHORIZED_BODY);
          expect(result.leakedFields).toEqual([]);
          expect(result.cookie).toEqual(CLEARED_SESSION_COOKIE);
        },
      );

      test.each(toCases(SESSION_ROUTES))(
        "%s returns only { authenticated: false }",
        async (_, route) => {
          const result = await readResponse(
            await request(route, { token: getToken(), silentCheck: true }),
          );

          expect(result.status).toBe(STATUS_CODE.SUCCESS);
          expect(result.body).toEqual({ authenticated: false });
          expect(Object.keys(result.body)).toEqual(["authenticated"]);
          expect(result.cookie).toEqual(CLEARED_SESSION_COOKIE);
        },
      );
    },
  );

  describe("Side effects", () => {
    test("Unauthenticated 'POST /api/v1/users' never persists the attacker user", async () => {
      await expect(user.findOnByUsername("attacker")).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    test("Expired session stays invalid after all attempts", async () => {
      await expect(
        session.findOneValidByToken(expiredToken),
      ).rejects.toBeInstanceOf(UnauthorizedError);
    });
  });
});
