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
  {
    method: "GET",
    path: "/api/v1/users/admin",
    label: "/api/v1/users/[username]",
  },
  { method: "GET", path: "/api/v1/migrations" },
  { method: "POST", path: "/api/v1/migrations" },
  { method: "GET", path: "/api/v1/project" },
  {
    method: "GET",
    path: "/api/v1/project/PRJ-001",
    label: "/api/v1/project/[id]",
  },
  {
    method: "GET",
    path: "/api/v1/project/PRJ-001/items",
    label: "/api/v1/project/[id]/items",
  },
  { method: "POST", path: "/api/v1/register", body: REGISTER_PAYLOAD },
  {
    method: "GET",
    path: "/api/v1/component/FLW21224113Z211",
    label: "/api/v1/component/[code]",
  },
  {
    method: "GET",
    path: "/api/v1/supplier/boilermaking",
    label: "/api/v1/supplier/[process]",
  },
  { method: "GET", path: "/api/v1/boilermaking" },
  { method: "POST", path: "/api/v1/boilermaking", body: PROCESS_PAYLOAD },
  {
    method: "GET",
    path: `/api/v1/boilermaking/${SPOOL_CODE}`,
    label: "/api/v1/boilermaking/[code]",
  },
  { method: "GET", path: "/api/v1/coating" },
  { method: "POST", path: "/api/v1/coating", body: PROCESS_PAYLOAD },
  {
    method: "GET",
    path: `/api/v1/coating/${SPOOL_CODE}`,
    label: "/api/v1/coating/[code]",
  },
  { method: "GET", path: "/api/v1/painting" },
  { method: "POST", path: "/api/v1/painting", body: PROCESS_PAYLOAD },
  {
    method: "GET",
    path: `/api/v1/painting/${SPOOL_CODE}`,
    label: "/api/v1/painting/[code]",
  },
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

const toCases = (routes) =>
  routes.map((route) => [
    `${route.method} '${route.label || route.path}'`,
    route,
  ]);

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

const EXPECTED_UNAUTHORIZED_RESPONSE = {
  status: STATUS_CODE.UNAUTHORIZED,
  body: UNAUTHORIZED_BODY,
  leakedFields: [],
  cookie: CLEARED_SESSION_COOKIE,
};

const EXPECTED_SILENT_RESPONSE = {
  status: STATUS_CODE.SUCCESS,
  body: { authenticated: false },
  leakedFields: [],
  cookie: CLEARED_SESSION_COOKIE,
};

function defineAnonymousTests(route, expectedSilentResponse) {
  describe("Anonymous user", () => {
    test("Without session", async () => {
      const result = await readResponse(await request(route));

      expect(result).toEqual(EXPECTED_UNAUTHORIZED_RESPONSE);
    });

    test("With nonexistent session", async () => {
      const result = await readResponse(
        await request(route, { token: FORGED_TOKEN }),
      );

      expect(result).toEqual(EXPECTED_UNAUTHORIZED_RESPONSE);
    });

    test("With expired session", async () => {
      const result = await readResponse(
        await request(route, { token: expiredToken }),
      );

      expect(result).toEqual(EXPECTED_UNAUTHORIZED_RESPONSE);
    });

    test("Without session and silent check", async () => {
      const result = await readResponse(
        await request(route, { silentCheck: true }),
      );

      expect(result).toEqual(expectedSilentResponse);
    });

    test("With nonexistent session and silent check", async () => {
      const result = await readResponse(
        await request(route, { token: FORGED_TOKEN, silentCheck: true }),
      );

      expect(result).toEqual(expectedSilentResponse);
    });

    test("With expired session and silent check", async () => {
      const result = await readResponse(
        await request(route, { token: expiredToken, silentCheck: true }),
      );

      expect(result).toEqual(expectedSilentResponse);
    });
  });
}

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();

  const createdUser = await orchestrator.createUser({
    username: "security_expired_user",
    password: "senhaTest123",
  });
  const expiredSession = await orchestrator.createExpiredSession(
    createdUser.id,
  );

  expiredToken = expiredSession.token;
});

describe.each(toCases(SESSION_ROUTES))("%s", (_, route) => {
  defineAnonymousTests(route, EXPECTED_SILENT_RESPONSE);
});

describe.each(toCases(BUSINESS_ROUTES))("%s", (_, route) => {
  defineAnonymousTests(route, EXPECTED_UNAUTHORIZED_RESPONSE);
});

describe("Session and user persistence", () => {
  describe("Anonymous user", () => {
    test("With expired session in database", async () => {
      await expect(
        session.findOneValidByToken(expiredToken),
      ).rejects.toBeInstanceOf(UnauthorizedError);
    });

    test("Without creating user on unauthorized POST", async () => {
      await expect(user.findOnByUsername("attacker")).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    test("With expired session remaining invalid", async () => {
      await expect(
        session.findOneValidByToken(expiredToken),
      ).rejects.toBeInstanceOf(UnauthorizedError);
    });
  });
});
