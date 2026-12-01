const ALLOWED_METHODS = "GET,POST,PUT,PATCH,DELETE,OPTIONS";
const ALLOWED_HEADERS = "Content-Type, Authorization, X-Requested-With";

export function normalizeOrigin(origin) {
  if (!origin || typeof origin !== "string") {
    return "";
  }

  return origin.trim().replace(/\/+$/, "");
}

export function parseAllowedOrigins(
  rawValue = process.env.CORS_ALLOWED_ORIGINS,
) {
  if (!rawValue) {
    return [];
  }

  return String(rawValue)
    .split(",")
    .map((origin) => normalizeOrigin(origin))
    .filter((origin) => Boolean(origin) && origin !== "*");
}

export function isOriginAllowed(
  origin,
  allowedOrigins = parseAllowedOrigins(),
) {
  const normalizedOrigin = normalizeOrigin(origin);

  if (!normalizedOrigin) {
    return false;
  }

  return allowedOrigins.includes(normalizedOrigin);
}

export function buildCorsHeaders(
  origin,
  allowedOrigins = parseAllowedOrigins(),
) {
  const headers = {
    Vary: "Origin",
  };

  if (!isOriginAllowed(origin, allowedOrigins)) {
    return headers;
  }

  return {
    ...headers,
    "Access-Control-Allow-Origin": normalizeOrigin(origin),
    "Access-Control-Allow-Methods": ALLOWED_METHODS,
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    "Access-Control-Allow-Credentials": "true",
  };
}
