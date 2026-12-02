const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  setQrPayload,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");
const {
  SPOOL_VALID_CODE,
  SPOOL_VALID_RAW,
  SPOOL_UNREGISTERED_CODE,
  SPOOL_UNREGISTERED_RAW,
  COMPONENT_COMMON_CODE,
  COMPONENT_COMMON_RAW,
  INVALID_QR_RAW,
} = require("../fixtures/qr-payloads");

test.describe("Validação de QRCode (/validates-qrcode)", () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthenticatedUser(page);
    await installQrCameraMock(page);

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
                status_acronym: "RE",
                status: "reservado",
              },
            ],
          }),
        });
      },
    );

    await page.route(
      `**/api/v1/boilermaking/${SPOOL_UNREGISTERED_CODE}`,
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: [] }),
        });
      },
    );

    await page.route(
      `**/api/v1/component/${COMPONENT_COMMON_CODE}`,
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            data: [
              {
                codigo: COMPONENT_COMMON_CODE,
                descricao: "FLANGE ACO CARBONO",
              },
            ],
          }),
        });
      },
    );

    await page.goto("/validates-qrcode");
    await page.getByRole("button", { name: /ler qrcode/i }).click();
    await expect(page.getByTestId("qr-reader")).toBeVisible();
  });

  test("valida Spool válido e exibe confirmação de sucesso", async ({
    page,
  }) => {
    await setQrPayload(page, SPOOL_VALID_RAW);

    await expect(
      page.getByText(/o qrcode está conforme e válido/i),
    ).toBeVisible();
    await expect(
      page.getByText(new RegExp(`Spool: ${SPOOL_VALID_CODE}`)),
    ).toBeVisible();

    await setQrPayload(page, null);
    await page
      .getByRole("button", { name: /^fechar$/i })
      .last()
      .click();
  });

  test("valida Componente válido após leitura", async ({ page }) => {
    await setQrPayload(page, COMPONENT_COMMON_RAW);

    await expect(
      page.getByText(/o qrcode está conforme e válido/i),
    ).toBeVisible();
    await expect(
      page.getByText(new RegExp(`Componente: ${COMPONENT_COMMON_CODE}`)),
    ).toBeVisible();
  });

  test("rejeita QRCode inválido fora do padrão", async ({ page }) => {
    await setQrPayload(page, INVALID_QR_RAW);

    await expect(
      page.getByText(
        /o qrcode é inválido,\s*ou\s+está fora do padrão definido/i,
      ),
    ).toBeVisible();
  });

  test("informa quando Spool não está cadastrado no sistema", async ({
    page,
  }) => {
    await setQrPayload(page, SPOOL_UNREGISTERED_RAW);

    await expect(
      page.getByText(/sem cadastrado ou não foi encontrado no sistema/i),
    ).toBeVisible();
  });

  test("fecha o leitor de QRCode ao clicar em Fechar", async ({ page }) => {
    await page.getByTitle("Fechar e cancelar a leitura QRCode").click();
    await expect(page).toHaveURL(/\/$/);
  });
});
