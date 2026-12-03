const { test, expect } = require("playwright/test");
const {
  installQrCameraMock,
  openQrReader,
  setQrPayload,
  mockAuthenticatedUser,
} = require("../helpers/qr-camera-mock");
const {
  SPOOL_VALID_CODE,
  SPOOL_VALID_RAW,
  SPOOL_OTHER_PROCESS_CODE,
  SPOOL_OTHER_PROCESS_RAW,
} = require("../fixtures/qr-payloads");

test.describe("Fluxo de Processo via QRCode (/boilermaking)", () => {
  let postedPayloads = [];

  test.beforeEach(async ({ page }) => {
    postedPayloads = [];
    await mockAuthenticatedUser(page);
    await installQrCameraMock(page);

    await page.route(
      (url) => url.pathname === "/api/v1/boilermaking",
      async (route) => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON();
          postedPayloads.push(body);
          await route.fulfill({
            status: 201,
            contentType: "application/json",
            body: JSON.stringify({
              status_code: 201,
              message: "Processo atualizado com sucesso",
            }),
          });
          return;
        }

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
                history: [],
              },
            ],
            quantities: { RE: 1 },
            total: 1,
          }),
        });
      },
    );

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
      `**/api/v1/boilermaking/${SPOOL_OTHER_PROCESS_CODE}`,
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            data: [
              {
                codigo: SPOOL_OTHER_PROCESS_CODE,
                descricao: "SPOOL EM REVESTIMENTO",
                process_acronym: "RR",
                status_acronym: "RE",
                status: "reservado",
              },
            ],
          }),
        });
      },
    );

    await page.goto("/boilermaking");
    await openQrReader(page);
  });

  test("bloqueia Spool pertencente a outro processo", async ({ page }) => {
    await setQrPayload(page, SPOOL_OTHER_PROCESS_RAW);

    await expect(
      page.getByText(
        /o código escaneado encontra-se no processo de REVESTIMENTO/i,
      ),
    ).toBeVisible();
  });

  test("carrega Spool válido do processo e executa transição de status", async ({
    page,
  }) => {
    await setQrPayload(page, SPOOL_VALID_RAW);

    await expect(
      page.getByText(new RegExp(`Spool: ${SPOOL_VALID_CODE}`)),
    ).toBeVisible();

    await setQrPayload(page, null);
    await page
      .getByRole("button", { name: /^fechar$/i })
      .last()
      .click();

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
