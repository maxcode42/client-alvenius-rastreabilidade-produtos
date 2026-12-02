import webserver from "infra/webserver";

const ALLOWED_METHODS = "GET,POST,PUT,PATCH,DELETE,OPTIONS";
const ALLOWED_HEADERS = "Content-Type, Authorization, X-Requested-With";

export function normalizeOrigin(origin) {
  if (!origin || typeof origin !== "string") {
    return "";
  }

  return origin.trim().replace(/\/+$/, "");
}

export function parseAllowedOrigins(rawValue = webserver.origin) {
  const origins = new Set();

  // If a custom rawValue is passed (not the default), use only that
  if (rawValue !== webserver.origin) {
    if (!rawValue) {
      return [];
    }

    return String(rawValue)
      .split(",")
      .map((origin) => normalizeOrigin(origin))
      .filter((origin) => Boolean(origin) && origin !== "*");
  }

  // Default behavior: include webserver.origin
  if (rawValue) {
    const normalized = normalizeOrigin(rawValue);
    if (normalized && normalized !== "*") {
      origins.add(normalized);
    }
  }

  // Extra origins (e.g. server IPs), comma separated: CORS_ALLOWED_ORIGINS
  String(process.env.CORS_ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => normalizeOrigin(origin))
    .filter((origin) => origin && origin !== "*")
    .forEach((origin) => origins.add(origin));

  // In preview environment, also include VERCEL_BRANCH_URL if defined
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL) {
    const branchUrl = normalizeOrigin(
      `https://${process.env.VERCEL_BRANCH_URL}`,
    );
    if (branchUrl && branchUrl !== "*") {
      origins.add(branchUrl);
    }
  }

  return Array.from(origins);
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
