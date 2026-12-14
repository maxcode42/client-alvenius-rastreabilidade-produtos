const path = require("node:path");
const { execSync } = require("node:child_process");

const dotenv = require("dotenv");
const dotenvExpand = require("dotenv-expand");

const { getProtheusBaseURLs } = require("../config/env");

const envConfig = dotenv.config({
  path: path.resolve(process.cwd(), ".env.development"),
});
dotenvExpand.expand(envConfig);

const COMPOSE_FILE = "infra/compose.yaml";
const MAX_WAIT_ATTEMPTS = 30;
const RETRY_DELAY_MS = 1000;
const REQUEST_TIMEOUT_MS = 3000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getMockServiceName(baseUrl, index) {
  try {
    const parsed = new URL(baseUrl);
    if (parsed.port === "4001") return "protheus-mock-1";
    if (parsed.port === "4002") return "protheus-mock-2";
  } catch {
    // fallback by index
  }
  return `protheus-mock-${index + 1}`;
}

function startContainers() {
  console.log("\n🐳 Subindo containers via docker compose...");
  execSync(`docker compose --progress=plain -f ${COMPOSE_FILE} up -d`, {
    stdio: "inherit",
  });
}

function restartMockService(serviceName) {
  console.log(
    `🔄 Reiniciando container ${serviceName} para recarregar mock...`,
  );
  execSync(
    `docker compose --progress=plain -f ${COMPOSE_FILE} restart ${serviceName}`,
    {
      stdio: "inherit",
    },
  );
}

async function waitForMockResponse(baseUrl) {
  for (let attempt = 1; attempt <= MAX_WAIT_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (response.status > 0) {
        return true;
      }
    } catch {
      // aguarda servidor subir
    }

    process.stdout.write(".");
    await sleep(RETRY_DELAY_MS);
  }

  throw new Error(
    `Timeout aguardando container mock responder em ${baseUrl} após ${MAX_WAIT_ATTEMPTS} tentativas.`,
  );
}

async function checkMockHasData(baseUrl) {
  try {
    const rootResponse = await fetch(`${baseUrl}/`, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!rootResponse.ok) {
      return false;
    }

    const dataResponse = await fetch(
      `${baseUrl}/wsrastreio/lista?sigla=CA&project=PRJ-2026-0414`,
      {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );

    if (!dataResponse.ok) {
      return false;
    }

    const payload = await dataResponse.json();
    return Array.isArray(payload?.OBJECTS) && payload.OBJECTS.length > 0;
  } catch {
    return false;
  }
}

async function syncMockViaEndpoint(baseUrl) {
  try {
    const response = await fetch(`${baseUrl}/__mock/sync`, {
      method: "POST",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    return response.ok;
  } catch {
    return false;
  }
}

async function ensureMockReadyAndSynced(baseUrl, index) {
  const serviceName = getMockServiceName(baseUrl, index);

  process.stdout.write(`\n🔴 Aguardando mock (${baseUrl}) responder...`);
  await waitForMockResponse(baseUrl);
  console.log(`\n🟢 Mock (${baseUrl}) respondendo!`);

  let hasData = await checkMockHasData(baseUrl);

  if (hasData) {
    console.log(`✅ Mock (${baseUrl}) com dados carregados e sincronizados.`);
    return;
  }

  console.log(
    `⚠️ Mock (${baseUrl}) sem dados carregados. Acionando sincronização...`,
  );

  const synced = await syncMockViaEndpoint(baseUrl);
  if (synced) {
    hasData = await checkMockHasData(baseUrl);
  }

  if (!hasData) {
    restartMockService(serviceName);
    await waitForMockResponse(baseUrl);
    hasData = await checkMockHasData(baseUrl);
  }

  if (!hasData) {
    throw new Error(
      `Falha ao garantir dados carregados no mock (${baseUrl}) / serviço ${serviceName}.`,
    );
  }

  console.log(`✅ Mock (${baseUrl}) sincronizado com sucesso!`);
}

async function main() {
  startContainers();

  const configuredURLs = getProtheusBaseURLs();
  const mockURLs =
    configuredURLs.length > 0
      ? configuredURLs
      : ["http://localhost:4001", "http://localhost:4002"];

  for (let index = 0; index < mockURLs.length; index += 1) {
    await ensureMockReadyAndSynced(mockURLs[index], index);
  }

  console.log("\n🟢 Todos os containers mock estão prontos e sincronizados!\n");
}

main().catch((error) => {
  console.error("\n❌ Erro ao inicializar/sincronizar mocks:", error.message);
  process.exit(1);
});
