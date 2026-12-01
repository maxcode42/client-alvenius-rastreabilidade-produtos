import fs from "fs";
import path from "path";

const projectRoot = path.resolve(process.cwd());
const packageJsonPath = path.join(projectRoot, "package.json");
const nextConfigPath = path.join(projectRoot, "next.config.js");
const envExamplePath = path.join(projectRoot, ".env.example");
const envDevelopmentPath = path.join(projectRoot, ".env.development");

describe("Application Version Configuration", () => {
  let packageJson;
  let nextConfig;

  beforeAll(() => {
    // Load package.json
    const packageJsonContent = fs.readFileSync(packageJsonPath, "utf-8");
    packageJson = JSON.parse(packageJsonContent);

    // Load next.config.js dynamically
    // We need to use require to load the actual config
    delete require.cache[nextConfigPath];
    nextConfig = require(nextConfigPath);
  });

  describe("next.config.js", () => {
    test("should have poweredByHeader set to false", () => {
      expect(nextConfig.poweredByHeader).toBe(false);
    });

    test("should have NEXT_PUBLIC_APP_VERSION environment variable defined", () => {
      expect(nextConfig.env).toBeDefined();
      expect(nextConfig.env.NEXT_PUBLIC_APP_VERSION).toBeDefined();
    });

    test("should have NEXT_PUBLIC_APP_VERSION matching package.json version", () => {
      const expectedVersion = `v${packageJson.version}`;
      expect(nextConfig.env.NEXT_PUBLIC_APP_VERSION).toBe(expectedVersion);
    });
  });

  describe(".env files", () => {
    test(".env.example should not contain NEXT_PUBLIC_APP_VERSION key", () => {
      expect(fs.existsSync(envExamplePath)).toBe(true);
      const envExampleContent = fs.readFileSync(envExamplePath, "utf-8");
      expect(envExampleContent).not.toMatch(/NEXT_PUBLIC_APP_VERSION=/);
    });

    test(".env.development should not contain NEXT_PUBLIC_APP_VERSION key", () => {
      expect(fs.existsSync(envDevelopmentPath)).toBe(true);
      const envDevelopmentContent = fs.readFileSync(
        envDevelopmentPath,
        "utf-8",
      );
      expect(envDevelopmentContent).not.toMatch(/NEXT_PUBLIC_APP_VERSION=/);
    });
  });

  describe("Version consistency", () => {
    test("package.json should have a valid version", () => {
      expect(packageJson.version).toBeDefined();
      expect(typeof packageJson.version).toBe("string");
      expect(packageJson.version).toMatch(/^\d+\.\d+\.\d+/);
    });

    test("environment variable should be in format v<major>.<minor>.<patch>", () => {
      const version = nextConfig.env.NEXT_PUBLIC_APP_VERSION;
      expect(version).toMatch(/^v\d+\.\d+\.\d+/);
    });
  });
});
