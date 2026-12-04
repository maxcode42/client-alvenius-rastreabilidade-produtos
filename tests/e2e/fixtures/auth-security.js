// Massa de dados da suíte de segurança de rotas sem login.
const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
const COOKIE_NAME = process.env.COOKIE_NAME || "session_id";
const FORGED_TOKEN = "forged-token-123";
const ABORT_FETCHING = "Abort fetching component";
const SESSION_CHECK_HEADERS = { "x-session-check": "1" };

// CORS aceita só a origem do webserver; a camada de sessão roda nela.
function defaultConsoleOrigin() {
  const url = new URL(BASE_URL);
  if (url.hostname === "127.0.0.1") url.hostname = "localhost";
  return url.origin;
}
const CONSOLE_ORIGIN = process.env.E2E_CONSOLE_ORIGIN || defaultConsoleOrigin();

const SENSITIVE_KEYS = [
  "data",
  "id",
  "username",
  "token",
  "token_protheus",
  "password",
];

const PROTECTED_ROUTES = [
  "/",
  "/home-buttons",
  "/processes",
  "/register",
  "/validates-qrcode",
  "/boilermaking",
  "/coating",
  "/painting",
  "/transfer/component",
  "/transfer/component/create",
  "/transfer/process/boilermaking",
  "/transfer/process/boilermaking/create",
  "/transfer/process/coating",
  "/transfer/process/painting",
];

const FAKE_PROJECT = { id: "PRJ-FORJADO", name: "Projeto Forjado" };

const SPOOL_BODY = {
  projectId: "PRJ-001",
  spool: { codigo: "SPOOL-FORJADO-001", descricao: "Spool forjado" },
  itens: [{ codigo: "COMP-001", quantidade: 1 }],
};

const API_ATTACKS = [
  { method: "GET", path: "/api/v1/project" },
  { method: "GET", path: "/api/v1/project/PRJ-001/items" },
  { method: "POST", path: "/api/v1/register", body: SPOOL_BODY },
  {
    method: "POST",
    path: "/api/v1/users",
    body: {
      username: "invasor",
      email: "invasor@example.test",
      password: "senha-invasor-123",
    },
  },
  { method: "GET", path: "/api/v1/users/admin" },
  { method: "GET", path: "/api/v1/migrations" },
  { method: "POST", path: "/api/v1/migrations", body: {} },
  { method: "GET", path: "/api/v1/boilermaking" },
  { method: "POST", path: "/api/v1/boilermaking", body: SPOOL_BODY },
  { method: "GET", path: "/api/v1/coating" },
  { method: "POST", path: "/api/v1/coating", body: SPOOL_BODY },
  { method: "GET", path: "/api/v1/painting" },
  { method: "POST", path: "/api/v1/painting", body: SPOOL_BODY },
  { method: "GET", path: "/api/v1/transfer/component" },
  { method: "POST", path: "/api/v1/transfer/component", body: SPOOL_BODY },
  { method: "GET", path: "/api/v1/transfer/process/boilermaking" },
  {
    method: "POST",
    path: "/api/v1/transfer/process/boilermaking",
    body: SPOOL_BODY,
  },
];

const DELETE_ATTACKS = [
  "/api/v1/project",
  "/api/v1/users/admin",
  "/api/v1/register",
  "/api/v1/migrations",
  "/api/v1/boilermaking",
  "/api/v1/transfer/component",
].map((path) => ({ method: "DELETE", path }));

module.exports = {
  BASE_URL,
  COOKIE_NAME,
  FORGED_TOKEN,
  ABORT_FETCHING,
  SESSION_CHECK_HEADERS,
  CONSOLE_ORIGIN,
  SENSITIVE_KEYS,
  PROTECTED_ROUTES,
  FAKE_PROJECT,
  SPOOL_BODY,
  API_ATTACKS,
  DELETE_ATTACKS,
};
