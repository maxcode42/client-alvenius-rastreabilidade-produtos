const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  openQrReader,
  setQrPayload,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");
const {
  mockBoilermakingSpoolRoute,
  mockComponentRoute,
} = require("../helpers/qr-api-mocks");
const {
  SPOOL_VALID,
  SPOOL_VALID_CODE,
  SPOOL_VALID_RAW,
  SPOOL_UNREGISTERED_CODE,
  SPOOL_UNREGISTERED_RAW,
  COMPONENT_COMMON,
  COMPONENT_COMMON_CODE,
  COMPONENT_COMMON_RAW,
  INVALID_QR_RAW,
} = require("../fixtures/qr-payloads");

test.describe("GET '/validates-qrcode'", () => {
  test.describe("Default user", () => {
    test.beforeEach(async ({ page }) => {
      await mockAuthenticatedUser(page);
      await installQrCameraMock(page);
      await mockBoilermakingSpoolRoute(page, SPOOL_VALID_CODE, SPOOL_VALID);
      await mockBoilermakingSpoolRoute(page, SPOOL_UNREGISTERED_CODE);
      await mockComponentRoute(page, COMPONENT_COMMON);

      await page.goto("/validates-qrcode");
      await openQrReader(page);
    });

    test("With registered spool", async ({ page }) => {
      const trigger = page.getByRole("button", { name: /ler qrcode/i });
      await expect(trigger).toBeDisabled();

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

      await expect(page.getByText(/clique no botão/i)).toBeVisible();
      await expect(trigger).toBeEnabled();
    });

    test("With registered component", async ({ page }) => {
      await setQrPayload(page, COMPONENT_COMMON_RAW);

      await expect(
        page.getByText(/o qrcode está conforme e válido/i),
      ).toBeVisible();
      await expect(
        page.getByText(new RegExp(`Componente: ${COMPONENT_COMMON_CODE}`)),
      ).toBeVisible();
    });

    test("With invalid QRCode", async ({ page }) => {
      await setQrPayload(page, INVALID_QR_RAW);

      await expect(
        page.getByText(
          /o qrcode é inválido,\s*ou\s+está fora do padrão definido/i,
        ),
      ).toBeVisible();
    });

    test("With unregistered spool", async ({ page }) => {
      await setQrPayload(page, SPOOL_UNREGISTERED_RAW);

      await expect(
        page.getByText(/sem cadastrado ou não foi encontrado no sistema/i),
      ).toBeVisible();
    });

    test("Closing reader on cancel", async ({ page }) => {
      await page.getByTitle("Fechar e cancelar a leitura QRCode").click();
      await expect(page).toHaveURL(/\/$/);
    });
  });
});
