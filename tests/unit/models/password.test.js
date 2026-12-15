import password from "models/password";

describe("models/password", () => {
  const ORIGINAL_ENV = {
    NODE_ENV: process.env.NODE_ENV,
    HASH_PEPPER: process.env.HASH_PEPPER,
    HASH_ROUNDS: process.env.HASH_ROUNDS,
  };

  function restoreEnvVar(key, value) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }

  afterEach(() => {
    restoreEnvVar("NODE_ENV", ORIGINAL_ENV.NODE_ENV);
    restoreEnvVar("HASH_PEPPER", ORIGINAL_ENV.HASH_PEPPER);
    restoreEnvVar("HASH_ROUNDS", ORIGINAL_ENV.HASH_ROUNDS);
  });

  describe("in non-production environments (test/development)", () => {
    test("hashes and compares password without HASH_PEPPER", async () => {
      process.env.NODE_ENV = "test";
      delete process.env.HASH_PEPPER;
      delete process.env.HASH_ROUNDS;

      const hashedPassword = await password.hash("SenhaForte123!");

      expect(typeof hashedPassword).toBe("string");
      expect(hashedPassword).not.toBe("SenhaForte123!");
      await expect(
        password.compare("SenhaForte123!", hashedPassword),
      ).resolves.toBe(true);
      await expect(
        password.compare("SenhaErrada123!", hashedPassword),
      ).resolves.toBe(false);
    });

    test("hashes and compares password with special characters", async () => {
      process.env.NODE_ENV = "test";
      delete process.env.HASH_PEPPER;
      delete process.env.HASH_ROUNDS;
      const special = "S3nh@-Esp.2026+1#2&3%4=5/6?7!'()* fim";

      const hashedPassword = await password.hash(special);

      await expect(password.compare(special, hashedPassword)).resolves.toBe(
        true,
      );
      await expect(
        password.compare(special.replace(" ", "+"), hashedPassword),
      ).resolves.toBe(false);
    });

    test("hashes and compares password in development with HASH_PEPPER", async () => {
      process.env.NODE_ENV = "development";
      process.env.HASH_PEPPER = "dev-pepper-secret";

      const hashedPassword = await password.hash("SenhaForte123!");

      await expect(
        password.compare("SenhaForte123!", hashedPassword),
      ).resolves.toBe(true);
      await expect(
        password.compare("SenhaErrada123!", hashedPassword),
      ).resolves.toBe(false);
    });
  });

  describe("in production environment", () => {
    test("hashes and compares password with valid HASH_PEPPER and HASH_ROUNDS", async () => {
      process.env.NODE_ENV = "production";
      process.env.HASH_PEPPER = "prod-pepper-secret";
      process.env.HASH_ROUNDS = "1";

      const hashedPassword = await password.hash("SenhaForte123!");

      expect(typeof hashedPassword).toBe("string");
      expect(hashedPassword).not.toBe("SenhaForte123!");
      await expect(
        password.compare("SenhaForte123!", hashedPassword),
      ).resolves.toBe(true);
      await expect(
        password.compare("SenhaErrada123!", hashedPassword),
      ).resolves.toBe(false);
    });

    describe("HASH_PEPPER validation", () => {
      beforeEach(() => {
        process.env.NODE_ENV = "production";
        process.env.HASH_ROUNDS = "1";
      });

      test("hash throws explicit error when HASH_PEPPER is missing", async () => {
        delete process.env.HASH_PEPPER;

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_PEPPER não configurado em ambiente de produção.",
        );
      });

      test("hash throws explicit error when HASH_PEPPER is empty", async () => {
        process.env.HASH_PEPPER = "";

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_PEPPER não configurado em ambiente de produção.",
        );
      });

      test("hash throws explicit error when HASH_PEPPER is whitespace only", async () => {
        process.env.HASH_PEPPER = "   ";

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_PEPPER não configurado em ambiente de produção.",
        );
      });

      test("compare throws explicit error when HASH_PEPPER is missing", async () => {
        delete process.env.HASH_PEPPER;

        await expect(
          password.compare("SenhaForte123!", "$2b$04$storedhash"),
        ).rejects.toThrow(
          "HASH_PEPPER não configurado em ambiente de produção.",
        );
      });

      test("compare throws explicit error when HASH_PEPPER is empty", async () => {
        process.env.HASH_PEPPER = "";

        await expect(
          password.compare("SenhaForte123!", "$2b$04$storedhash"),
        ).rejects.toThrow(
          "HASH_PEPPER não configurado em ambiente de produção.",
        );
      });

      test("compare throws explicit error when HASH_PEPPER is whitespace only", async () => {
        process.env.HASH_PEPPER = "   ";

        await expect(
          password.compare("SenhaForte123!", "$2b$04$storedhash"),
        ).rejects.toThrow(
          "HASH_PEPPER não configurado em ambiente de produção.",
        );
      });
    });

    describe("HASH_ROUNDS validation in hash", () => {
      beforeEach(() => {
        process.env.NODE_ENV = "production";
        process.env.HASH_PEPPER = "prod-pepper-secret";
      });

      test("throws explicit error when HASH_ROUNDS is missing", async () => {
        delete process.env.HASH_ROUNDS;

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_ROUNDS inválido ou não configurado em ambiente de produção.",
        );
      });

      test("throws explicit error when HASH_ROUNDS is non-numeric", async () => {
        process.env.HASH_ROUNDS = "abc";

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_ROUNDS inválido ou não configurado em ambiente de produção.",
        );
      });

      test("throws explicit error when HASH_ROUNDS is decimal", async () => {
        process.env.HASH_ROUNDS = "1.5";

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_ROUNDS inválido ou não configurado em ambiente de produção.",
        );
      });

      test("throws explicit error when HASH_ROUNDS is less than 1 (zero)", async () => {
        process.env.HASH_ROUNDS = "0";

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_ROUNDS inválido ou não configurado em ambiente de produção.",
        );
      });

      test("throws explicit error when HASH_ROUNDS is negative", async () => {
        process.env.HASH_ROUNDS = "-2";

        await expect(password.hash("SenhaForte123!")).rejects.toThrow(
          "HASH_ROUNDS inválido ou não configurado em ambiente de produção.",
        );
      });
    });
  });
});
