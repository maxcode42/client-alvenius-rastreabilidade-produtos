const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  setQrPayload,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");
const {
  SPOOL_VALID_CODE,
  SPOOL_VALID_RAW,
  COMPONENT_COMMON_CODE,
  COMPONENT_COMMON_RAW,
} = require("../fixtures/qr-payloads");

test.describe("Transferência via QRCode (/transfer)", () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthenticatedUser(page);
    await installQrCameraMock(page);

    await page.route("**/api/v1/supplier/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            code: "FORN01",
            store: "01",
            name: "FORNECEDOR E2E",
          },
        ]),
      });
    });
  });

  test("transfere Spool por processo e bloqueia leitura duplicada", async ({
    page,
  }) => {
    await page.route(
      `**/api/v1/boilermaking/${SPOOL_VALID_CODE}`,
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            data: [
              {
                codigo: SPOOL_VALID_CODE,
                descricao: "TUBO ACO CARBONO 100MM",
                process_acronym: "CA",
                status_acronym: "RO",
                status: "romaneio",
              },
            ],
          }),
        });
      },
    );

    await page.goto("/transfer/process/boilermaking/create");
    await page.getByRole("button", { name: /ler qrcode/i }).click();
    await expect(page.getByTestId("qr-reader")).toBeVisible();

    // Primeira leitura adiciona o Spool na lista
    await setQrPayload(page, SPOOL_VALID_RAW);
    await expect(
      page.getByText(new RegExp(`Spool: ${SPOOL_VALID_CODE}`)),
    ).toBeVisible();
    await setQrPayload(page, null);
    await page
      .getByRole("button", { name: /^fechar$/i })
      .last()
      .click();

    await expect(
      page.locator("table").getByText(SPOOL_VALID_CODE).first(),
    ).toBeVisible();

    // Segunda leitura do mesmo Spool bloqueia duplicidade
    await setQrPayload(page, SPOOL_VALID_RAW);
    await expect(
      page.getByText(/spool já está na lista de transfêrencia/i),
    ).toBeVisible();
  });

  test("lê Componente e adiciona na lista de transferência de componentes", async ({
    page,
  }) => {
    await page.goto("/transfer/component/create");
    await page.getByRole("button", { name: /ler qrcode/i }).click();
    await expect(page.getByTestId("qr-reader")).toBeVisible();

    await setQrPayload(page, COMPONENT_COMMON_RAW);
    await expect(
      page.getByText(new RegExp(`Componente: ${COMPONENT_COMMON_CODE}`)),
    ).toBeVisible();

    await setQrPayload(page, null);
    await page
      .getByRole("button", { name: /^fechar$/i })
      .last()
      .click();

    await expect(
      page.locator("table").getByText(COMPONENT_COMMON_CODE).first(),
    ).toBeVisible();
  });
});
