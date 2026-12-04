import fs from "fs";
import path from "path";

const projectRoot = path.resolve(process.cwd());
const packageJsonPath = path.join(projectRoot, "package.json");
const nextConfigPath = path.join(projectRoot, "next.config.js");
const envExamplePath = path.join(projectRoot, ".env.example");
const envDevelopmentPath = path.join(projectRoot, ".env.development");

const REQUIRED_ENV_EXAMPLE_KEYS = [
  "POSTGRES_HOST",
  "POSTGRES_PORT",
  "POSTGRES_DB",
  "POSTGRES_USER",
  "POSTGRES_PASSWORD",
  "DATABASE_URL",
  "API_BASE_URL",
  "API_PROTHEUS_BASE_URL",
  "API_TEST_PROTHEUS_BASE_URL",
  "CORS_ALLOWED_ORIGINS",
  "HASH_ROUNDS",
  "HASH_PEPPER",
  "UUID_VERSION",
  "COOKIE_NAME",
  "USERNAME_TEST",
  "PASSWORD_TEST",
];

describe("Version configuration", () => {
  let packageJson;
  let nextConfig;

  beforeAll(() => {
    const packageJsonContent = fs.readFileSync(packageJsonPath, "utf-8");
    packageJson = JSON.parse(packageJsonContent);

    // next.config.js precisa ser recarregado via require para refletir o valor real
    delete require.cache[nextConfigPath];
    nextConfig = require(nextConfigPath);
  });

  describe("next.config.js", () => {
    test("Without poweredByHeader", () => {
      expect(nextConfig.poweredByHeader).toBe(false);
    });

    test("With NEXT_PUBLIC_APP_VERSION matching package.json", () => {
      expect(nextConfig.env).toBeDefined();
      expect(nextConfig.env.NEXT_PUBLIC_APP_VERSION).toBe(
        `v${packageJson.version}`,
      );
    });

    test("With valid semver format", () => {
      expect(packageJson.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(nextConfig.env.NEXT_PUBLIC_APP_VERSION).toMatch(
        /^v\d+\.\d+\.\d+$/,
      );
    });
  });

  describe("Environment files", () => {
    test("Without NEXT_PUBLIC_APP_VERSION in .env.example", () => {
      expect(fs.existsSync(envExamplePath)).toBe(true);
      const envExampleContent = fs.readFileSync(envExamplePath, "utf-8");
      expect(envExampleContent).not.toMatch(/NEXT_PUBLIC_APP_VERSION=/);
    });

    test("With required keys in .env.example", () => {
      expect(fs.existsSync(envExamplePath)).toBe(true);
      const envExampleContent = fs.readFileSync(envExamplePath, "utf-8");
      REQUIRED_ENV_EXAMPLE_KEYS.forEach((key) => {
        expect(envExampleContent).toMatch(new RegExp(`^${key}=`, "m"));
      });
    });

    test("Without NEXT_PUBLIC_APP_VERSION in .env.development when present", () => {
      // .env.development é ignorado pelo Git e pode não existir em clone limpo
      const envDevelopmentContent = fs.existsSync(envDevelopmentPath)
        ? fs.readFileSync(envDevelopmentPath, "utf-8")
        : "";
      expect(fs.existsSync(envExamplePath)).toBe(true);
      expect(envDevelopmentContent).not.toMatch(/NEXT_PUBLIC_APP_VERSION=/);
    });
  });
});
