const createProtheusMockServer = require("./api-protheus");

const path = require("node:path");

const envPath = path.resolve(process.cwd(), ".env.development");

const result = require("dotenv").config({
  path: envPath,
});

if (result.error) {
  console.error("[ENV ERROR]:", result.error);
}
// else {
//   console.log("[ENV LOADED]:", Object.keys(result.parsed));
// }

async function start() {
  const port =
    Number(process.env.PORT || process.env.MOCK_PORT || process.argv[2]) ||
    undefined;

  const server = createProtheusMockServer({
    port,
  });

  // carrega mocks padrão
  server.httpSetup();

  // inicia servidor
  await server.start();

  // opcional: graceful shutdown
  const shutdown = async () => {
    console.log("\n[MOCK] Encerrando...");
    await server.stop();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start();
