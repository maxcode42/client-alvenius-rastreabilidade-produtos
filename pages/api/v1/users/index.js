import { createRouter } from "next-connect";

import user from "models/user";
import session from "models/session";
import controller from "infra/controller";
import { STATUS_CODE } from "types/status-code";

const router = createRouter();

router.use(controller.filterResponseFields(["password"]));
router.post(postHandler);

export default router.handler(controller.errorHandlers);

async function postHandler(req, res) {
  const token = req.cookies[process.env.COOKIE_NAME];
  const sessionObject = await session.findOneValidByToken(token);

  const userInputValues = req.body;

  const results = await user.create(userInputValues);

  await controller.setSessionCookie(res, sessionObject.token);

  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  res.status(STATUS_CODE.CREATE).json(results);
}
