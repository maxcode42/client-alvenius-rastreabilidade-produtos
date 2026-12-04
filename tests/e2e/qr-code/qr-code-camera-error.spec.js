const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  openQrReader,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");

test.describe("GET '/validates-qrcode'", () => {
  test.describe("Default user", () => {
    test("With denied camera permission", async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", (error) => {
        pageErrors.push(error);
      });

      await mockAuthenticatedUser(page);
      await installQrCameraMock(page, { cameraError: "NotAllowedError" });

      await page.goto("/validates-qrcode");
      await openQrReader(page);
      await expect(
        page.getByTitle("Fechar e cancelar a leitura QRCode"),
      ).toBeVisible();

      expect(pageErrors).toEqual([]);
    });
  });
});
