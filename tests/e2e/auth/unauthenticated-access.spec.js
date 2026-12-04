// Segurança de rotas sem login (JOB-20261203-009), contra o servidor real.
const { test, expect } = require("playwright/test");
const {
  BASE_URL,
  CONSOLE_ORIGIN,
  SESSION_CHECK_HEADERS,
  PROTECTED_ROUTES,
  FAKE_PROJECT,
  API_ATTACKS,
} = require("../fixtures/auth-security");
const {
  forgedCookie,
  seedFakeProjectStorage,
  trackBrowserIssues,
  abortErrors,
  settle,
  expectSilentSessionCheck,
  collectDeleteBypassFailures,
  openConsoleLogin,
  collectUnauthorizedApiResponses,
  expectLoginScreen,
  expectNoProtectedContent,
  mockExpiredSessionRoutes,
} = require("../helpers/auth-security");

for (const route of PROTECTED_ROUTES) {
  test.describe(`GET '${route}'`, () => {
    test.describe.configure({ timeout: 60_000 });

    test.describe("Anonymous user", () => {
      test("Without session", async ({ page }) => {
        const issues = trackBrowserIssues(page);

        await page.goto(route);
        await expectLoginScreen(page);
        await expectNoProtectedContent(page);
        await settle(page);

        await expect(page).toHaveURL(/\/login$/);
        expect(abortErrors(issues)).toEqual([]);
        expect(issues.unauthorized).toEqual([]);
      });

      test("With nonexistent session", async ({ page, context }) => {
        await context.addCookies([forgedCookie()]);
        await seedFakeProjectStorage(page);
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
    });
  });
}

test.describe("GET '/'", () => {
  test.describe.configure({ timeout: 60_000 });

  test.describe("Default user", () => {
    test("With expired session", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await mockExpiredSessionRoutes(page);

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
});

test.describe("Fetch '/api/v1/**'", () => {
  test.describe.configure({ timeout: 60_000 });

  test.describe("Anonymous user", () => {
    test("Without session", async ({ page }) => {
      await openConsoleLogin(page);
      const failures = await collectUnauthorizedApiResponses(page, API_ATTACKS);
      expect(failures).toEqual([]);
    });

    test("Without session and silent check", async ({ page }) => {
      await openConsoleLogin(page);
      const failures = await collectUnauthorizedApiResponses(
        page,
        API_ATTACKS,
        { headersList: [SESSION_CHECK_HEADERS] },
      );
      expect(failures).toEqual([]);
    });

    test("With nonexistent session", async ({ page, context }) => {
      await openConsoleLogin(page, context, true);
      const failures = await collectUnauthorizedApiResponses(page, API_ATTACKS);
      expect(failures).toEqual([]);
    });

    test("With nonexistent session and silent check", async ({
      page,
      context,
    }) => {
      await openConsoleLogin(page, context, true);
      const failures = await collectUnauthorizedApiResponses(
        page,
        API_ATTACKS,
        { headersList: [SESSION_CHECK_HEADERS] },
      );
      expect(failures).toEqual([]);
    });
  });

  test.describe("Disallowed origin", () => {
    test("With mutating requests", async ({ page, context }) => {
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
      const failures = await collectUnauthorizedApiResponses(page, mutating, {
        allowedStatuses: [403],
        headersList: [undefined, SESSION_CHECK_HEADERS],
      });
      expect(failures).toEqual([]);
    });
  });
});

test.describe("Fetch GET '/api/v1/user'", () => {
  test.describe.configure({ timeout: 60_000 });

  test.describe("Anonymous user", () => {
    test("Without session", async ({ page }) => {
      await openConsoleLogin(page);
      await expectSilentSessionCheck(page, "GET", "/api/v1/user");
    });

    test("With nonexistent session", async ({ page, context }) => {
      await openConsoleLogin(page, context, true);
      await expectSilentSessionCheck(page, "GET", "/api/v1/user");
    });
  });
});

test.describe("Fetch DELETE '/api/v1/**'", () => {
  test.describe.configure({ timeout: 60_000 });

  test.describe("Anonymous user", () => {
    test("Without session", async ({ page }) => {
      await openConsoleLogin(page);
      await expectSilentSessionCheck(page, "DELETE", "/api/v1/sessions");
      const failures = await collectDeleteBypassFailures(page);
      expect(failures).toEqual([]);
    });

    test("With nonexistent session", async ({ page, context }) => {
      await openConsoleLogin(page, context, true);
      await expectSilentSessionCheck(page, "DELETE", "/api/v1/sessions");
      const failures = await collectDeleteBypassFailures(page);
      expect(failures).toEqual([]);
    });
  });
});
