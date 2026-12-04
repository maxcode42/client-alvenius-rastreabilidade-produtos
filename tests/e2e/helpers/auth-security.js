const { expect } = require("playwright/test");
const {
  BASE_URL,
  COOKIE_NAME,
  FORGED_TOKEN,
  ABORT_FETCHING,
  CONSOLE_ORIGIN,
  SENSITIVE_KEYS,
  FAKE_PROJECT,
  SESSION_CHECK_HEADERS,
  DELETE_ATTACKS,
} = require("../fixtures/auth-security");

function forgedCookie(origin = BASE_URL) {
  const { hostname } = new URL(origin);
  return {
    name: COOKIE_NAME,
    value: FORGED_TOKEN,
    domain: hostname,
    path: "/",
  };
}

// Semeia projeto ativo falso nos storages antes de qualquer script da página.
async function seedFakeProjectStorage(page, project = FAKE_PROJECT) {
  await page.addInitScript((value) => {
    const raw = JSON.stringify(value);
    window.localStorage.setItem("alvenius:activeProject", raw);
    window.sessionStorage.setItem("rastreabilidade:active-project", raw);
  }, project);
}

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

// Aguarda a navegação assentar para capturar erros tardios.
async function settle(page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(500);
}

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

async function openConsoleLogin(page, context, forged = false) {
  if (forged) await context.addCookies([forgedCookie(CONSOLE_ORIGIN)]);
  await page.goto(`${CONSOLE_ORIGIN}/login`);
  await expect(page.locator("#username")).toBeVisible({ timeout: 30_000 });
}

// Dispara cada ataque (por header) e devolve as respostas fora do esperado:
// status não permitido ou JSON vazando chaves sensíveis. Esperado: [].
async function collectUnauthorizedApiResponses(
  page,
  attacks,
  { allowedStatuses = [401], headersList = [undefined] } = {},
) {
  const failures = [];

  for (const attack of attacks) {
    for (const headers of headersList) {
      const result = await consoleFetch(page, { ...attack, headers });
      const leaked = findSensitiveKeys(result.json);
      if (!allowedStatuses.includes(result.status) || leaked.length > 0) {
        failures.push({
          request: `${attack.method} ${attack.path}${headers ? " (headers)" : ""}`,
          status: result.status,
          leaked,
        });
      }
    }
  }

  return failures;
}

// Sem header → 401 sem chaves sensíveis; com x-session-check → 200 { authenticated: false }.
async function expectSilentSessionCheck(page, method, path) {
  const plain = await consoleFetch(page, { method, path });
  expect(plain.status).toBe(401);
  expect(findSensitiveKeys(plain.json)).toEqual([]);

  const silent = await consoleFetch(page, {
    method,
    path,
    headers: SESSION_CHECK_HEADERS,
  });
  expect(silent.status).toBe(200);
  expect(silent.json).toEqual({ authenticated: false });
}

// DELETE em rotas críticas, com e sem bypass x-session-check: só 401/405 sem vazamento.
function collectDeleteBypassFailures(page) {
  return collectUnauthorizedApiResponses(page, DELETE_ATTACKS, {
    allowedStatuses: [401, 405],
    headersList: [undefined, SESSION_CHECK_HEADERS],
  });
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

// Sessão válida na 1ª chamada a /api/v1/user, expirada nas seguintes;
// /api/v1/project responde 401.
async function mockExpiredSessionRoutes(page) {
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
}

module.exports = {
  forgedCookie,
  seedFakeProjectStorage,
  trackBrowserIssues,
  abortErrors,
  findSensitiveKeys,
  settle,
  consoleFetch,
  openConsoleLogin,
  collectUnauthorizedApiResponses,
  expectSilentSessionCheck,
  collectDeleteBypassFailures,
  expectLoginScreen,
  expectNoProtectedContent,
  mockExpiredSessionRoutes,
};
