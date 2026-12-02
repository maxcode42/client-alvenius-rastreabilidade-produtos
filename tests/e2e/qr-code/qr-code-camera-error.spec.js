const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");

test.describe("Erro de permissão de câmera (NotAllowedError)", () => {
  test("lida com NotAllowedError sem lançar pageerror não tratado", async ({
    page,
  }) => {
    const pageErrors = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await mockAuthenticatedUser(page);
    await installQrCameraMock(page, { cameraError: "NotAllowedError" });

    await page.goto("/validates-qrcode");
    await page.getByRole("button", { name: /ler qrcode/i }).click();

    await expect(page.getByTestId("qr-reader")).toBeVisible();
    await expect(
      page.getByTitle("Fechar e cancelar a leitura QRCode"),
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});
