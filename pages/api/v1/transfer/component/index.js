import { createRouter } from "next-connect";

import { STATUS_CODE } from "types/status-code";

import controller from "infra/controller";
import component from "models/transfer/component";
import session from "models/session";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(req, res) {
  const token = req.cookies[process.env.COOKIE_NAME];

  const sessionObject = await session.findOneValidByToken(token);

  const results = await component.findAll(
    sessionObject.token_protheus,
    req?.query?.projectId,
  );

  await controller.setSessionCookie(res, sessionObject.token);

  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  res.status(STATUS_CODE.SUCCESS).json(results);
}

async function postHandler(req, res) {
  const registerInputValues = req.body;
  const token = req.cookies[process.env.COOKIE_NAME];

  const sessionObject = await session.findOneValidByToken(token);

  const results = await component.create(
    sessionObject.token_protheus,
    registerInputValues,
  );

  await controller.setSessionCookie(res, sessionObject.token);

  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  res.status(STATUS_CODE.CREATE).json(results);
}
