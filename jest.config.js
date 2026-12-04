const path = require("path");
const dotenv = require("dotenv");
const nextJest = require("next/jest");
const dotenvExpand = require("dotenv-expand");
const nextConfig = require("./next.config");

const envPath = path.resolve(process.cwd(), ".env.development");

dotenv.config({
  path: envPath,
});

dotenvExpand.expand({
  ...dotenv,
  parsed: {
    ...dotenv.parsed,
    ...process.env,
  },
});

// Apply Next.js config env variables to process.env for Jest tests
Object.assign(process.env, nextConfig.env || {});

const createJestConfig = nextJest({
  dir: "./",
});

module.exports = async () => {
  const baseConfig = await createJestConfig({
    moduleDirectories: ["node_modules", "<rootDir>"],
    setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
    moduleNameMapper: {
      "\\.(wav|mp3|ogg)$": "<rootDir>/tests/mocks/file-mock.js",
    },
    // collectCoverageFrom: [
    //   "<rootDir>/**/*.{js,jsx,ts,tsx}",
    //   "!**/*.d.ts",
    //   "!**/node_modules/**",
    //   "!**/.next/**",
    //   "!**/coverage/**",
    // ],

    // coveragePathIgnorePatterns: [
    //   "/node_modules/",
    //   "/.next/",
    //   "/coverage/",
    //   "/public/",
    // ],
  })();

  // `node-pg-migrate@9` é publicado apenas como ESM (dist/bundle/index.js),
  // então o Jest precisa transformá-lo em vez de ignorá-lo como o restante
  // de `node_modules` (`next/jest` define um `transformIgnorePatterns`
  // padrão que ignora tudo em `node_modules`). O transform específico abaixo
  // também neutraliza o uso de `import.meta.dirname` do pacote, que o
  // parser do SWC rejeita fora de um módulo ES real.
  const transformIgnorePatterns = ["/node_modules/(?!(node-pg-migrate)/)"];

  const transform = {
    "node-pg-migrate/.*\\.(js|jsx|ts|tsx|mjs)$": [
      "<rootDir>/jest.node-pg-migrate-transform.js",
    ],
    ...baseConfig.transform,
  };

  return {
    testTimeout: 60000,

    collectCoverage: false,
    coverageDirectory: "coverage",

    coverageReporters: ["text", "lcov", "html", "json-summary"],

    projects: [
      {
        ...baseConfig,
        // displayName: "api",
        testEnvironment: "node",
        transformIgnorePatterns,
        transform,
        testMatch: [
          "<rootDir>/tests/**/api/**/*.test.js",
          "<rootDir>/tests/**/api/**/*.test.ts",
          "<rootDir>/tests/unit/*.test.js",
          "<rootDir>/tests/unit/*.test.ts",
          "<rootDir>/tests/unit/models/**/*.test.js",
          "<rootDir>/tests/unit/models/**/*.test.ts",
          "<rootDir>/tests/unit/util/**/*.test.js",
          "<rootDir>/tests/unit/config/**/*.test.js",
        ],
      },
      {
        ...baseConfig,
        // displayName: "web",
        testEnvironment: "jsdom",
        transformIgnorePatterns,
        transform,
        testMatch: [
          "<rootDir>/tests/**/web/**/*.test.js",
          "<rootDir>/tests/**/web/**/*.test.ts",
        ],
      },
    ],
  };
};
