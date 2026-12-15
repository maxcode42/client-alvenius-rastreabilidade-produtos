const path = require("node:path");

const dotenv = require("dotenv");

// garante carregamento correto do .env (override: recarrega valores antigos)
function loadEnvDevelopment() {
  dotenv.config({
    path: path.resolve(process.cwd(), ".env.development"),
    override: true,
  });
}

loadEnvDevelopment();

const { getProtheusBaseURL } = require("../../../infra/config/env");
const { createRouteRegistry } = require("../server/route-registry");
const { createHttpServer } = require("../server/http-server");
const rotatingSpool = require("./rotating-spool");
const noProjects = require("./no-projects");

/* extrai porta da BASE_URL */
function extractPortFromURL(url) {
  try {
    const parsed = new URL(url);
    return parsed.port ? Number(parsed.port) : 80;
  } catch {
    return 4001; // fallback seguro
  }
}

function createProtheusMockServer({ port } = {}) {
  const baseURL = getProtheusBaseURL();
  const envPort = Number(process.env.PORT || process.env.MOCK_PORT);

  // prioridade: param → env → baseURL → fallback
  const resolvedPort = port || envPort || extractPortFromURL(baseURL) || 4001;

  const registry = createRouteRegistry();

  const server = createHttpServer({
    port: resolvedPort,
    registry,
  });

  function on(method, path, handler) {
    registry.on(method, path, handler);
  }

  function reset() {
    registry.reset();
  }

  function registerInternalRoutes() {
    on("GET", "/__mock/status", async (_req, res) => {
      const routes = registry.list();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          status: "ok",
          routesCount: routes.length,
          routes,
        }),
      );
    });

    on("GET", "/__mock/rotating-spool", async (_req, res) => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(rotatingSpool.snapshot()));
    });

    on("POST", "/__mock/rotating-spool/reset", async (_req, res) => {
      rotatingSpool.reset();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(rotatingSpool.snapshot()));
    });

    on("GET", "/__mock/no-projects", async (_req, res) => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(noProjects.snapshot()));
    });

    on("POST", "/__mock/no-projects", async (req, res) => {
      noProjects.setEnabled(req.body?.enabled);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(noProjects.snapshot()));
    });

    on("POST", "/__mock/sync", async (_req, res) => {
      setup();
      const routes = registry.list();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          status: "synced",
          routesCount: routes.length,
          routes,
        }),
      );
    });
  }

  function setup() {
    loadEnvDevelopment();
    registry.reset();
    registerInternalRoutes();

    ["./http-setup", "./project-routes", "./project-fixtures"].forEach(
      (modulePath) => delete require.cache[require.resolve(modulePath)],
    );
    const { httpSetup: freshHttpSetup } = require("./http-setup");

    freshHttpSetup({ on });
  }

  return {
    start: server.start,
    stop: server.stop,
    on,
    reset,
    httpSetup: setup,
    sync: setup,
  };
}

module.exports = createProtheusMockServer;
