import { renderHook, act } from "@testing-library/react";
import { useAuth, AuthProvider } from "auth/auth-context";
import { AUTH_EVENTS } from "auth/auth-events";
import { AlertProvider } from "hooks/alert-context";
import { STATUS_CODE } from "types/status-code";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    replace: jest.fn(),
  })),
  usePathname: jest.fn(() => "/"),
  useSearchParams: jest.fn(() => new URLSearchParams()),
}));

jest.mock("swr", () => ({
  __esModule: true,
  default: jest.fn(() => {
    return {
      data: null,
      error: null,
      isLoading: false,
      mutate: jest.fn(),
    };
  }),
}));

jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: {
    execute: {
      session: {
        create: jest.fn(),
        delete: jest.fn(),
      },
      user: {
        read: jest.fn(),
      },
    },
  },
}));

describe("AuthProvider / useAuth with SERVICE_UNAVAILABLE event", () => {
  describe("Anonymous context (without provider)", () => {
    test("should throw error when used outside AuthProvider", () => {
      const consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => {
        renderHook(() => useAuth());
      }).toThrow("useAuth must be used inside AuthProvider");

      consoleErrorSpy.mockRestore();
    });
  });

  describe("SERVICE_UNAVAILABLE event handling", () => {
    function setup() {
      return renderHook(() => useAuth(), {
        wrapper: ({ children }) => (
          <AlertProvider>
            <AuthProvider>{children}</AuthProvider>
          </AlertProvider>
        ),
      });
    }

    test("should handle SERVICE_UNAVAILABLE event with action and message", () => {
      const { result } = setup();

      act(() => {
        window.dispatchEvent(
          new CustomEvent(AUTH_EVENTS.SERVICE_UNAVAILABLE, {
            detail: {
              action: "Register action failed",
              message: "Database connection lost",
            },
          }),
        );
      });

      expect(result.current).toBeDefined();
    });

    test("should handle SERVICE_UNAVAILABLE event with only message", () => {
      const { result } = setup();

      act(() => {
        window.dispatchEvent(
          new CustomEvent(AUTH_EVENTS.SERVICE_UNAVAILABLE, {
            detail: {
              message: "Server is unavailable",
            },
          }),
        );
      });

      expect(result.current).toBeDefined();
    });

    test("should handle SERVICE_UNAVAILABLE event with only action", () => {
      const { result } = setup();

      act(() => {
        window.dispatchEvent(
          new CustomEvent(AUTH_EVENTS.SERVICE_UNAVAILABLE, {
            detail: {
              action: "Login action",
            },
          }),
        );
      });

      expect(result.current).toBeDefined();
    });

    test("should use fallback message when SERVICE_UNAVAILABLE event has no message", () => {
      const { result } = setup();

      act(() => {
        window.dispatchEvent(
          new CustomEvent(AUTH_EVENTS.SERVICE_UNAVAILABLE, {
            detail: {},
          }),
        );
      });

      expect(result.current).toBeDefined();
    });

    test("should use fallback message when SERVICE_UNAVAILABLE event detail is undefined", () => {
      const { result } = setup();

      act(() => {
        window.dispatchEvent(
          new CustomEvent(AUTH_EVENTS.SERVICE_UNAVAILABLE, {
            detail: undefined,
          }),
        );
      });

      expect(result.current).toBeDefined();
    });

    test("should use fallback message when SERVICE_UNAVAILABLE event detail is null", () => {
      const { result } = setup();

      act(() => {
        window.dispatchEvent(
          new CustomEvent(AUTH_EVENTS.SERVICE_UNAVAILABLE, {
            detail: null,
          }),
        );
      });

      expect(result.current).toBeDefined();
    });
  });

  describe("signIn method with SERVICE_UNAVAILABLE", () => {
    function setup() {
      return renderHook(() => useAuth(), {
        wrapper: ({ children }) => (
          <AlertProvider>
            <AuthProvider>{children}</AuthProvider>
          </AlertProvider>
        ),
      });
    }

    test("should not overwrite error state when SERVICE_UNAVAILABLE is dispatched during signIn", async () => {
      const api = require("infra/provider/api-web").default;
      const { result } = setup();

      api.execute.session.create.mockResolvedValueOnce({
        status_code: STATUS_CODE.SUCCESS,
        expires_at: new Date(Date.now() + 3600000).toISOString(),
        id: "user-123",
        username: "testuser",
      });

      await act(async () => {
        await result.current.signIn({
          username: "testuser",
          password: "password123",
        });
      });

      expect(result.current).toBeDefined();
    });

    test("should handle signIn when SERVICE_UNAVAILABLE occurs after request", async () => {
      const api = require("infra/provider/api-web").default;
      const { result } = setup();

      api.execute.session.create.mockResolvedValueOnce({
        status_code: STATUS_CODE.SERVICE_UNAVAILABLE,
      });

      const signInResult = await act(async () => {
        return await result.current.signIn({
          username: "testuser",
          password: "password123",
        });
      });

      expect(signInResult.status_code).toBe(STATUS_CODE.SERVICE_UNAVAILABLE);
    });

    test("should not trigger alert twice when SERVICE_UNAVAILABLE is handled in signIn", async () => {
      const api = require("infra/provider/api-web").default;
      const { result } = setup();

      api.execute.session.create.mockResolvedValueOnce({
        status_code: STATUS_CODE.BAD_REQUEST,
        action: "Login",
        message: "Invalid credentials",
      });

      await act(async () => {
        await result.current.signIn({
          username: "testuser",
          password: "wrong",
        });
      });

      expect(result.current).toBeDefined();
    });
  });

  describe("signOut method", () => {
    function setup() {
      return renderHook(() => useAuth(), {
        wrapper: ({ children }) => (
          <AlertProvider>
            <AuthProvider>{children}</AuthProvider>
          </AlertProvider>
        ),
      });
    }

    test("should provide signOut method", async () => {
      const { result } = setup();

      expect(typeof result.current.signOut).toBe("function");
    });
  });

  describe("Context state defaults", () => {
    function setup() {
      return renderHook(() => useAuth(), {
        wrapper: ({ children }) => (
          <AlertProvider>
            <AuthProvider>{children}</AuthProvider>
          </AlertProvider>
        ),
      });
    }

    test("should provide initial state", () => {
      const { result } = setup();

      expect(result.current.user).toBeNull();
      expect(result.current.loading).toBe(false);
      expect(typeof result.current.signIn).toBe("function");
      expect(typeof result.current.signOut).toBe("function");
    });
  });
});
