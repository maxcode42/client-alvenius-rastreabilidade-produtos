const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  openQrReader,
  setQrPayload,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");
const {
  mockBoilermakingSpoolRoute,
  mockBoilermakingListAndPostRoute,
  scanAndCloseQrModal,
} = require("../helpers/qr-api-mocks");
const {
  SPOOL_VALID,
  SPOOL_VALID_CODE,
  SPOOL_VALID_RAW,
  SPOOL_OTHER_PROCESS,
  SPOOL_OTHER_PROCESS_CODE,
  SPOOL_OTHER_PROCESS_RAW,
} = require("../fixtures/qr-payloads");

test.describe("GET '/boilermaking'", () => {
  test.describe("Default user", () => {
    let postedPayloads = [];

    test.beforeEach(async ({ page }) => {
      postedPayloads = [];
      await mockAuthenticatedUser(page);
      await installQrCameraMock(page);
      await mockBoilermakingListAndPostRoute(page, { postedPayloads });
      await mockBoilermakingSpoolRoute(page, SPOOL_VALID_CODE, SPOOL_VALID);
      await mockBoilermakingSpoolRoute(
        page,
        SPOOL_OTHER_PROCESS_CODE,
        SPOOL_OTHER_PROCESS,
      );

      await page.goto("/boilermaking");
      await openQrReader(page);
    });

    test("With spool from another process", async ({ page }) => {
      await setQrPayload(page, SPOOL_OTHER_PROCESS_RAW);

      await expect(
        page.getByText(
          /o código escaneado encontra-se no processo de REVESTIMENTO/i,
        ),
      ).toBeVisible();
    });

    test("With valid spool status update", async ({ page }) => {
      await scanAndCloseQrModal(
        page,
        SPOOL_VALID_RAW,
        new RegExp(`Spool: ${SPOOL_VALID_CODE}`),
      );

      const startButton = page.getByRole("button", { name: /iniciar/i });
      await expect(startButton).toBeEnabled();
      await startButton.click();

      await expect
        .poll(() => postedPayloads.length, {
          message:
            "Aguardando envio da transição de status para /api/v1/boilermaking",
        })
        .toBe(1);

      expect(postedPayloads[0]).toMatchObject({
        codigo: SPOOL_VALID_CODE,
        processo: "CA",
        status: "EX",
      });
    });
  });
});
