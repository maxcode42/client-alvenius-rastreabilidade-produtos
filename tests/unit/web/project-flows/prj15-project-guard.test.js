import { renderHook } from "@testing-library/react";
import { useRouter as useNextRouter } from "next/router";
import { useRouter, usePathname } from "next/navigation";

import { useProject } from "hooks/use-project";

import { useProjectGuard } from "hooks/use-project-guard";

jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
}));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { project: { read: jest.fn() } } },
}));
jest.mock("auth/auth-context", () => ({ useAuth: jest.fn() }));

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora Norte" };

let replace;

describe("PRJ-15 | useProjectGuard (sem projeto ativo → seleção)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    replace = jest.fn();
    useRouter.mockReturnValue({ replace });
    useNextRouter.mockReturnValue({ replace, isReady: true });
  });

  test.each([
    "/register",
    "/transfer",
    "/transfer/process/boilermaking",
    "/transfer/component/create",
    "/processes",
  ])("sem projeto ativo em %s redireciona para a seleção (/)", (pathname) => {
    usePathname.mockReturnValue(pathname);
    useProject.mockReturnValue({ activeProject: null });

    renderHook(() => useProjectGuard());

    expect(replace).toHaveBeenCalledWith("/");
  });

  test("com projeto ativo não redireciona", () => {
    usePathname.mockReturnValue("/register");
    useProject.mockReturnValue({ activeProject: PROJECT_A });

    renderHook(() => useProjectGuard());

    expect(replace).not.toHaveBeenCalled();
  });

  test.each(["/", "/login", "/validates-qrcode"])(
    "em %s não redireciona",
    (pathname) => {
      usePathname.mockReturnValue(pathname);
      useProject.mockReturnValue({ activeProject: null });

      renderHook(() => useProjectGuard());

      expect(replace).not.toHaveBeenCalled();
    },
  );

  test("retorna se o acesso está liberado", () => {
    usePathname.mockReturnValue("/register");
    useProject.mockReturnValue({ activeProject: PROJECT_A });

    const { result } = renderHook(() => useProjectGuard());

    expect(result.current).toEqual({ allowed: true });
  });

  test("sem projeto ativo retorna allowed false", () => {
    usePathname.mockReturnValue("/register");
    useProject.mockReturnValue({ activeProject: null });

    const { result } = renderHook(() => useProjectGuard());

    expect(result.current).toEqual({ allowed: false });
  });
});
