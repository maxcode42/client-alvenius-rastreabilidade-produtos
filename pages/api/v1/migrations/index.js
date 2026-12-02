import { createRouter } from "next-connect";

import migrator from "models/migrator";
import session from "models/session";
import controller from "infra/controller";
import { STATUS_CODE } from "types/status-code";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(req, res) {
  const token = req.cookies[process.env.COOKIE_NAME];
  const sessionObject = await session.findOneValidByToken(token);

  const results = await migrator.listPendingMigrations();

  await controller.setSessionCookie(res, sessionObject.token);

  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  res.status(STATUS_CODE.SUCCESS).json(results);
}

async function postHandler(req, res) {
  const token = req.cookies[process.env.COOKIE_NAME];
  const sessionObject = await session.findOneValidByToken(token);

  const results = await migrator.runPendingMigrations();

  await controller.setSessionCookie(res, sessionObject.token);

  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  const status = results.length > 0 ? STATUS_CODE.CREATE : STATUS_CODE.SUCCESS;

  res.status(status).json(results);
}
