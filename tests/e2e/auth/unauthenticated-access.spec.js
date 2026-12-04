/**
 * Segurança de rotas sem login (JOB-20261203-009).
 *
 * Bate no servidor real (baseURL do playwright.config.js, padrão
 * http://127.0.0.1:3000) SEM sessão válida. Não usa `mockAuthenticatedUser`
 * nos blocos 1 e 3; o bloco 2 intercepta apenas `/api/v1/user` e
 * `/api/v1/project` para simular uma sessão que expira.
 */
const { test, expect } = require("playwright/test");

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
const COOKIE_NAME = process.env.COOKIE_NAME || "session_id";
const FORGED_TOKEN = "forged-token-123";
const ABORT_FETCHING = "Abort fetching component";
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
];

/**
 * O middleware CORS só aceita a origem do webserver (padrão
 * http://localhost:3000). Requisições não-GET do navegador enviam `Origin`,
 * então o bloco 3 roda nessa origem para exercitar a camada de sessão (401).
 */
function defaultConsoleOrigin() {
  const url = new URL(BASE_URL);
  if (url.hostname === "127.0.0.1") url.hostname = "localhost";
  return url.origin;
}
const CONSOLE_ORIGIN = process.env.E2E_CONSOLE_ORIGIN || defaultConsoleOrigin();

function forgedCookie(origin = BASE_URL) {
  const { hostname } = new URL(origin);
  return {
    name: COOKIE_NAME,
    value: FORGED_TOKEN,
    domain: hostname,
    path: "/",
  };
}

/** Coleta erros de console, pageerror e respostas 401 da página. */
function trackBrowserIssues(page) {
  const issues = { consoleErrors: [], pageErrors: [], unauthorized: [] };

  page.on("console", (msg) => {
    if (msg.type() === "error") issues.consoleErrors.push(msg.text());
  });
  page.on("pageerror", (error) => {
    issues.pageErrors.push(String(error?.message || error));
  });
  page.on("response", (response) => {
    if (response.status() === 401) {
      issues.unauthorized.push(
        `${response.request().method()} ${response.url()}`,
      );
    }
  });

  return issues;
}

function abortErrors(issues) {
  return [...issues.consoleErrors, ...issues.pageErrors].filter((text) =>
    text.includes(ABORT_FETCHING),
  );
}

/** Busca recursiva de chaves sensíveis em respostas JSON. */
function findSensitiveKeys(value, found = new Set()) {
  if (Array.isArray(value)) {
    value.forEach((item) => findSensitiveKeys(item, found));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, nested]) => {
      if (SENSITIVE_KEYS.includes(key)) found.add(key);
      findSensitiveKeys(nested, found);
    });
  }
  return [...found];
}

async function expectLoginScreen(page) {
  await expect(page).toHaveURL(/\/login$/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
  await expect(page.locator("#username")).toBeVisible();
  await expect(page.locator("#password")).toBeVisible();
  await expect(page.getByRole("button", { name: /entrar/i })).toBeVisible();
}

async function expectNoProtectedContent(page) {
  await expect(
    page.getByRole("button", { name: /listar projetos/i }),
  ).toHaveCount(0);
  await expect(page.getByRole("button", { name: /ler qrcode/i })).toHaveCount(
    0,
  );
  await expect(page.getByRole("button", { name: /^sair$/i })).toHaveCount(0);
  await expect(page.getByText(/nenhum projeto selecionado/i)).toHaveCount(0);
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByTestId("qr-reader")).toHaveCount(0);
}

/** Aguarda a navegação assentar para capturar erros tardios. */
async function settle(page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(500);
}

/** Executa fetch dentro da página (equivalente ao console do navegador). */
async function consoleFetch(page, { method, path, body, headers }) {
  return page.evaluate(
    async ({ method, path, body, headers }) => {
      const response = await window.fetch(path, {
        method,
        headers: { "Content-Type": "application/json", ...(headers || {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = await response.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch {
        json = null;
      }
      return { status: response.status, json, text };
    },
    { method, path, body, headers },
  );
}

test.describe("Bloco 1 — acesso direto via URL sem login", () => {
  test.describe.configure({ timeout: 60_000 });

  for (const route of PROTECTED_ROUTES) {
    test(`sem cookie: ${route} redireciona para /login sem Abort/401`, async ({
      page,
    }) => {
      const issues = trackBrowserIssues(page);

      await page.goto(route);
      await expectLoginScreen(page);
      await expectNoProtectedContent(page);
      await settle(page);

      await expect(page).toHaveURL(/\/login$/);
      expect(abortErrors(issues)).toEqual([]);
      expect(issues.unauthorized).toEqual([]);
    });
  }

  for (const route of PROTECTED_ROUTES) {
    test(`cookie forjado + projeto forjado no storage: ${route} cai em /login`, async ({
      page,
      context,
    }) => {
      await context.addCookies([forgedCookie()]);
      await page.addInitScript((project) => {
        const raw = JSON.stringify(project);
        window.localStorage.setItem("alvenius:activeProject", raw);
        window.sessionStorage.setItem("rastreabilidade:active-project", raw);
      }, FAKE_PROJECT);

      const issues = trackBrowserIssues(page);

      await page.goto(route);
      await expectLoginScreen(page);
      await expectNoProtectedContent(page);
      await expect(page.getByText(FAKE_PROJECT.name)).toHaveCount(0);
      await settle(page);

      await expect(page).toHaveURL(/\/login$/);
      expect(abortErrors(issues)).toEqual([]);
      expect(issues.unauthorized).toEqual([]);
    });
  }
});

test.describe("Bloco 2 — expiração de sessão em tela protegida", () => {
  test.describe.configure({ timeout: 60_000 });

  test("alerta 'Sessão expirou' só redireciona ao fechar, uma única vez e sem Abort", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    let userCalls = 0;
    await page.route("**/api/v1/user", async (route) => {
      userCalls += 1;
      const body =
        userCalls === 1
          ? { id: 1, username: "e2e-sessao-expirada" }
          : { authenticated: false };
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(body),
      });
    });
    await page.route("**/api/v1/project", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          name: "UnauthorizedError",
          message: "Usuário não possui uma sessão ativa.",
          action: "Verifique se esse usuário esta logado e tente novamente.",
          status_code: 401,
        }),
      });
    });

    const issues = trackBrowserIssues(page);
    const loginNavigations = [];
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame() && /\/login$/.test(frame.url())) {
        loginNavigations.push(frame.url());
      }
    });

    await page.goto("/");
    const listProjects = page.getByRole("button", {
      name: /listar projetos/i,
    });
    await expect(listProjects).toBeVisible({ timeout: 30_000 });

    await listProjects.click();

    await expect(page.getByText("Sessão expirou.")).toBeVisible();
    await expect(page.getByText("Faça login novamente.")).toBeVisible();

    // Alerta aberto: nada de redirecionar antes do usuário fechar.
    await page.waitForTimeout(1500);
    await expect(page).not.toHaveURL(/\/login$/);
    expect(loginNavigations).toEqual([]);
    expect(abortErrors(issues)).toEqual([]);

    await page.getByRole("button", { name: "Fechar" }).last().click();

    await expectLoginScreen(page);
    await settle(page);
    await page.waitForTimeout(1000);

    await expect(page).toHaveURL(/\/login$/);
    expect(loginNavigations).toHaveLength(1);
    expect(abortErrors(issues)).toEqual([]);
  });
});

test.describe("Bloco 3 — ataques via console do navegador (window.fetch)", () => {
  test.describe.configure({ timeout: 60_000 });

  const scenarios = [
    { label: "sem cookie", forged: false },
    { label: "cookie forjado", forged: true },
  ];

  for (const { label, forged } of scenarios) {
    test.describe(label, () => {
      test.beforeEach(async ({ page, context }) => {
        if (forged) await context.addCookies([forgedCookie(CONSOLE_ORIGIN)]);
        await page.goto(`${CONSOLE_ORIGIN}/login`);
        await expect(page.locator("#username")).toBeVisible({
          timeout: 30_000,
        });
      });

      for (const bypass of [false, true]) {
        const mode = bypass ? "com bypass x-session-check: 1" : "normal";

        test(`GET/POST em APIs críticas retornam 401 sem dados (${mode})`, async ({
          page,
        }) => {
          const headers = bypass ? { "x-session-check": "1" } : undefined;
          const results = [];

          for (const attack of API_ATTACKS) {
            const result = await consoleFetch(page, { ...attack, headers });
            results.push({
              request: `${attack.method} ${attack.path}`,
              status: result.status,
              leaked: findSensitiveKeys(result.json),
            });
          }

          const failures = results.filter(
            (r) => r.status !== 401 || r.leaked.length > 0,
          );
          expect(failures).toEqual([]);
        });
      }

      test("GET /api/v1/user: 401 sem header e só { authenticated: false } com header", async ({
        page,
      }) => {
        const plain = await consoleFetch(page, {
          method: "GET",
          path: "/api/v1/user",
        });
        expect(plain.status).toBe(401);
        expect(findSensitiveKeys(plain.json)).toEqual([]);

        const silent = await consoleFetch(page, {
          method: "GET",
          path: "/api/v1/user",
          headers: { "x-session-check": "1" },
        });
        expect(silent.status).toBe(200);
        expect(silent.json).toEqual({ authenticated: false });
      });

      test("DELETE via console não remove nada nem vaza dados", async ({
        page,
      }) => {
        const plainSession = await consoleFetch(page, {
          method: "DELETE",
          path: "/api/v1/sessions",
        });
        expect(plainSession.status).toBe(401);
        expect(findSensitiveKeys(plainSession.json)).toEqual([]);

        const silentSession = await consoleFetch(page, {
          method: "DELETE",
          path: "/api/v1/sessions",
          headers: { "x-session-check": "1" },
        });
        expect(silentSession.status).toBe(200);
        expect(silentSession.json).toEqual({ authenticated: false });

        const results = [];
        for (const path of DELETE_ATTACKS) {
          for (const headers of [undefined, { "x-session-check": "1" }]) {
            const result = await consoleFetch(page, {
              method: "DELETE",
              path,
              headers,
            });
            results.push({
              request: `DELETE ${path}${headers ? " (bypass)" : ""}`,
              status: result.status,
              leaked: findSensitiveKeys(result.json),
            });
          }
        }

        const failures = results.filter(
          (r) => ![401, 405].includes(r.status) || r.leaked.length > 0,
        );
        expect(failures).toEqual([]);
      });
    });
  }

  test("origem fora da allow-list CORS: POST/DELETE barrados com 403 sem dados", async ({
    page,
    context,
  }) => {
    const { origin } = new URL(BASE_URL);
    test.skip(
      origin === CONSOLE_ORIGIN,
      "BASE_URL já é a origem permitida; sem origem alternativa para testar.",
    );

    await context.addCookies([forgedCookie(BASE_URL)]);
    await page.goto(`${BASE_URL}/login`);
    await expect(page.locator("#username")).toBeVisible({ timeout: 30_000 });

    const mutating = [
      ...API_ATTACKS.filter((attack) => attack.method === "POST"),
      { method: "DELETE", path: "/api/v1/sessions" },
    ];
    const results = [];
    for (const attack of mutating) {
      for (const headers of [undefined, { "x-session-check": "1" }]) {
        const result = await consoleFetch(page, { ...attack, headers });
        results.push({
          request: `${attack.method} ${attack.path}${headers ? " (bypass)" : ""}`,
          status: result.status,
          leaked: findSensitiveKeys(result.json),
        });
      }
    }

    const failures = results.filter(
      (r) => r.status !== 403 || r.leaked.length > 0,
    );
    expect(failures).toEqual([]);
  });
});
