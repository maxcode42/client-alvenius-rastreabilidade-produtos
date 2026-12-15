import { UnauthorizedError } from "infra/errors";
import apiProtheus from "infra/provider/api-protheus";
import authentication from "models/authentication";
import user from "models/user";

describe("models/authentication", () => {
  describe("getAuthenticateUser", () => {
    beforeEach(() => {
      jest
        .spyOn(user, "findOnByUsername")
        .mockResolvedValue({ id: "u1", username: "alice" });
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    test("Authenticates with lowercase access_token", async () => {
      jest
        .spyOn(apiProtheus.execute.session, "create")
        .mockResolvedValue({ access_token: "tok-lower" });

      const result = await authentication.getAuthenticateUser("alice", "pw");

      expect(result.token_protheus).toBe("tok-lower");
    });

    test("Authenticates with uppercase ACCESS_TOKEN", async () => {
      jest
        .spyOn(apiProtheus.execute.session, "create")
        .mockResolvedValue({ ACCESS_TOKEN: "tok-upper" });

      const result = await authentication.getAuthenticateUser("alice", "pw");

      expect(result.token_protheus).toBe("tok-upper");
    });

    test("Throws UnauthorizedError without any token", async () => {
      jest.spyOn(apiProtheus.execute.session, "create").mockResolvedValue({});

      const error = await authentication
        .getAuthenticateUser("alice", "pw")
        .catch((e) => e);

      expect(error).toBeInstanceOf(UnauthorizedError);
      expect(error.message).toBe("Dados de autenticação não conferem.");
    });
  });
});
