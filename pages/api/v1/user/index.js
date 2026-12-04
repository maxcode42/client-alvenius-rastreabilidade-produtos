import { createRouter } from "next-connect";

import user from "models/user";
import session from "models/session";
import controller from "infra/controller";
import { UnauthorizedError } from "infra/errors";
import { STATUS_CODE } from "types/status-code";

const router = createRouter();

router.use(controller.filterResponseFields(["password"]));
router.get(getHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(req, res) {
  const token = req.cookies[process.env.COOKIE_NAME];

  const isSilentCheck = req.headers?.["x-session-check"] === "1";

  // Desativa o cache do navegador obrigando a carregar dados em todas requisições
  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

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

  const result = await user.findOnById(sessionObject.user_id);

  await controller.setSessionCookie(res, sessionObject.token);

  res.status(STATUS_CODE.SUCCESS).json(result);
}
