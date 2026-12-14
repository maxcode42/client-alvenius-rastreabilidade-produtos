const { expect } = require("playwright/test");
const { setQrPayload } = require("./qr-camera-mock");
const { SPOOL_VALID, SUPPLIER_DEFAULT } = require("../fixtures/qr-payloads");

function fulfillJson(route, body, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

// Casa pelo pathname: o frontend anexa `?projectId=` (contrato v2) às buscas.
function matchPath(pathname) {
  return (url) => url.pathname === pathname;
}

// GET /api/v1/boilermaking/:codigo → { data: [spool] } ou { data: [] } se spool nulo.
async function mockBoilermakingSpoolRoute(page, code, spool = null) {
  await page.route(matchPath(`/api/v1/boilermaking/${code}`), (route) =>
    fulfillJson(route, { data: spool ? [spool] : [] }),
  );
}

// GET/POST /api/v1/boilermaking: lista com 1 spool; POST é registrado em `postedPayloads`.
async function mockBoilermakingListAndPostRoute(
  page,
  { spool = SPOOL_VALID, postedPayloads = [] } = {},
) {
  await page.route(
    (url) => url.pathname === "/api/v1/boilermaking",
    async (route) => {
      if (route.request().method() === "POST") {
        postedPayloads.push(route.request().postDataJSON());
        await fulfillJson(
          route,
          { status_code: 201, message: "Processo atualizado com sucesso" },
          201,
        );
        return;
      }

      await fulfillJson(route, {
        data: [{ ...spool, history: [] }],
        quantities: { [spool.status_acronym]: 1 },
        total: 1,
      });
    },
  );
}

// GET /api/v1/component/:codigo → { data: [component] }.
async function mockComponentRoute(page, component) {
  await page.route(
    matchPath(`/api/v1/component/${component.codigo}`),
    (route) => fulfillJson(route, { data: [component] }),
  );
}

// GET /api/v1/supplier/** → lista de fornecedores.
async function mockSupplierRoute(page, suppliers = [SUPPLIER_DEFAULT]) {
  await page.route("**/api/v1/supplier/**", (route) =>
    fulfillJson(route, suppliers),
  );
}

// Lê o payload, confirma o texto no modal, limpa o payload e fecha o modal.
async function scanAndCloseQrModal(page, rawPayload, expectedTextRegex) {
  await setQrPayload(page, rawPayload);
  await expect(page.getByText(expectedTextRegex)).toBeVisible();
  await setQrPayload(page, null);
  await page
    .getByRole("button", { name: /^fechar$/i })
    .last()
    .click();
}

module.exports = {
  fulfillJson,
  mockBoilermakingSpoolRoute,
  mockBoilermakingListAndPostRoute,
  mockComponentRoute,
  mockSupplierRoute,
  scanAndCloseQrModal,
};
