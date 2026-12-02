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
  COMPONENT_TUBE_CODE,
  COMPONENT_TUBE_RAW,
} = require("../fixtures/qr-payloads");

test.describe("Cadastro de Spool e Componentes via QRCode (/register)", () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthenticatedUser(page);
    await installQrCameraMock(page);

    await page.goto("/register");
    await page.getByRole("button", { name: /ler qrcode/i }).click();
    await expect(page.getByTestId("qr-reader")).toBeVisible();
  });

  test("lê Spool, componente comum, componente tubo com medida e remove item", async ({
    page,
  }) => {
    // 1. Leitura do Spool
    await setQrPayload(page, SPOOL_VALID_RAW);
    await expect(
      page.getByText(new RegExp(`Spool: ${SPOOL_VALID_CODE}`)),
    ).toBeVisible();
    await setQrPayload(page, null);
    await page
      .getByRole("button", { name: /^fechar$/i })
      .last()
      .click();

    // 2. Leitura do Componente comum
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
      page.getByRole("cell", { name: COMPONENT_COMMON_CODE, exact: true }),
    ).toBeVisible();

    // 3. Leitura do Componente tubo (abre formulário de medida)
    await setQrPayload(page, COMPONENT_TUBE_RAW);
    await expect(page.getByText(/quantidade componente/i)).toBeVisible();

    await setQrPayload(page, null);
    const amountInput = page.locator("#qtd");
    await amountInput.fill("02,500");
    await page.getByRole("button", { name: /confirmar/i }).click();

    await expect(
      page.getByRole("cell", { name: COMPONENT_TUBE_CODE, exact: true }),
    ).toBeVisible();

    // 4. Remoção de um item da tabela de componentes
    const removeButtons = page.locator("table button");
    await expect(removeButtons).toHaveCount(2);
    await removeButtons.first().click();

    await expect(
      page.getByRole("cell", { name: COMPONENT_COMMON_CODE, exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("cell", { name: COMPONENT_TUBE_CODE, exact: true }),
    ).toBeVisible();
  });
});
