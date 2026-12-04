import { createRouter } from "next-connect";

import { STATUS_CODE } from "types/status-code";

import controller from "infra/controller";
import { UnauthorizedError } from "infra/errors";

import authentication from "models/authentication";
import session from "models/session";

const router = createRouter();

router.use(controller.filterResponseFields(["token", "token_protheus"]));
router.post(postHandler);
router.delete(deleteHandler);
export default router.handler(controller.errorHandlers);

async function postHandler(req, res) {
  const userInputValues = req.body;

  const authenticatedUser = await authentication.getAuthenticateUser(
    userInputValues.username,
    userInputValues.password,
  );
  const result = await session.create(
    authenticatedUser.id,
    authenticatedUser.token_protheus,
  );

  await controller.setSessionCookie(res, result.token);

  res.status(STATUS_CODE.CREATE).json(result);
}

async function deleteHandler(req, res) {
  const token = req.cookies[process.env.COOKIE_NAME];

  const isSilentCheck = req.headers?.["x-session-check"] === "1";

  if (isSilentCheck && !token) {
    await controller.clearSessionCookie(res);
    return res.status(STATUS_CODE.SUCCESS).json({ authenticated: false });
  }

  let sessionObject;
  try {
    sessionObject = await session.findOneValidByToken(token);
  } catch (error) {
    if (isSilentCheck && error instanceof UnauthorizedError) {
      await controller.clearSessionCookie(res);
      return res.status(STATUS_CODE.SUCCESS).json({ authenticated: false });
    }
    throw error;
  }

  const expiredSession = await session.expireById(sessionObject.id);

  await controller.clearSessionCookie(res);

  res.status(STATUS_CODE.SUCCESS).json(expiredSession);
}
