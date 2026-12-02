import { createRouter } from "next-connect";

import user from "models/user";
import session from "models/session";
import controller from "infra/controller";
import { STATUS_CODE } from "types/status-code";

const router = createRouter();

router.use(controller.filterResponseFields(["password"]));
router.get(getHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(req, res) {
  const token = req.cookies[process.env.COOKIE_NAME];
  const sessionObject = await session.findOneValidByToken(token);

  const username = req.query.username;
  const userFound = await user.findOnByUsername(username);

  if (userFound.id !== sessionObject.user_id) {
    return res.status(403).json({
      name: "ForbiddenError",
      message: "Você não possui permissão para acessar este recurso.",
      action: "Verifique se você está autenticado com o usuário correto.",
      status_code: 403,
    });
  }

  await controller.setSessionCookie(res, sessionObject.token);

  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  res.status(STATUS_CODE.SUCCESS).json(userFound);
}
