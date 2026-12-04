const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  openQrReader,
  setQrPayload,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");
const {
  mockBoilermakingSpoolRoute,
  mockSupplierRoute,
  scanAndCloseQrModal,
} = require("../helpers/qr-api-mocks");
const {
  SPOOL_VALID_ROMANEIO,
  SPOOL_VALID_CODE,
  SPOOL_VALID_RAW,
  COMPONENT_COMMON_CODE,
  COMPONENT_COMMON_RAW,
} = require("../fixtures/qr-payloads");

async function setupTransferPage(page) {
  await mockAuthenticatedUser(page);
  await installQrCameraMock(page);
  await mockSupplierRoute(page);
}

test.describe("GET '/transfer/process/boilermaking/create'", () => {
  test.describe("Default user", () => {
    test.beforeEach(async ({ page }) => {
      await setupTransferPage(page);
      await mockBoilermakingSpoolRoute(
        page,
        SPOOL_VALID_CODE,
        SPOOL_VALID_ROMANEIO,
      );
      await page.goto("/transfer/process/boilermaking/create");
      await openQrReader(page);
    });

    test("With valid spool and duplicate check", async ({ page }) => {
      // Primeira leitura adiciona o Spool na lista
      await scanAndCloseQrModal(
        page,
        SPOOL_VALID_RAW,
        new RegExp(`Spool: ${SPOOL_VALID_CODE}`),
      );
      await expect(
        page.locator("table").getByText(SPOOL_VALID_CODE).first(),
      ).toBeVisible();

      // Segunda leitura do mesmo Spool bloqueia duplicidade
      await setQrPayload(page, SPOOL_VALID_RAW);
      await expect(
        page.getByText(/spool já está na lista de transfêrencia/i),
      ).toBeVisible();
    });
  });
});

test.describe("GET '/transfer/component/create'", () => {
  test.describe("Default user", () => {
    test.beforeEach(async ({ page }) => {
      await setupTransferPage(page);
      await page.goto("/transfer/component/create");
      await openQrReader(page);
    });

    test("With valid component", async ({ page }) => {
      await scanAndCloseQrModal(
        page,
        COMPONENT_COMMON_RAW,
        new RegExp(`Componente: ${COMPONENT_COMMON_CODE}`),
      );

      await expect(
        page.locator("table").getByText(COMPONENT_COMMON_CODE).first(),
      ).toBeVisible();
    });
  });
});
