/*
 * Credencial de fixture com caracteres especiais na senha, aceita pelo mock
 * Protheus em `POST /api/oauth2/v1/token` (regressão de percent-encoding).
 */
const SPECIAL_PASSWORD_USER = {
  username: "user.special-chars",
  password: "S3nh@-Esp.2026+1#2&3%4=5/6?7!'()*:$_;,~ fim",
};

module.exports = { SPECIAL_PASSWORD_USER };
