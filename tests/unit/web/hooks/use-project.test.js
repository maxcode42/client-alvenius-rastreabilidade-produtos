import { act, renderHook, waitFor } from "@testing-library/react";

import api from "infra/provider/api-web";
import { useAuth } from "auth/auth-context";

import { ProjectProvider, useProject } from "hooks/use-project";

jest.mock("auth/auth-context", () => ({ useAuth: jest.fn() }));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { project: { read: jest.fn() } } },
}));

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora" };
const PROJECT_B = { id: "PRJ-2026-0427", name: "Estação Norte" };

function storedValues() {
  return Object.keys(window.sessionStorage).map((key) =>
    window.sessionStorage.getItem(key),
  );
}

function setup() {
  return renderHook(() => useProject(), {
    wrapper: ({ children }) => <ProjectProvider>{children}</ProjectProvider>,
  });
}

describe("ProjectProvider / useProject", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.sessionStorage.clear();
    window.localStorage.clear();
    useAuth.mockReturnValue({ user: { id: 1, username: "user" } });
  });

  test("lança erro fora do ProjectProvider", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useProject())).toThrow(
      "useProject must be used inside ProjectProvider",
    );

    spy.mockRestore();
  });

  test("estado inicial sem projeto ativo", () => {
    const { result } = setup();

    expect(result.current.activeProject).toBeNull();
    expect(result.current.projects).toEqual([]);
    expect(result.current.status).toBe("idle");
    expect(typeof result.current.selectProject).toBe("function");
    expect(typeof result.current.clearProject).toBe("function");
    expect(typeof result.current.loadProjects).toBe("function");
  });

  describe("seleção (R5)", () => {
    test("selectProject define o projeto ativo e guarda só em sessionStorage", () => {
      const { result } = setup();

      act(() => result.current.selectProject(PROJECT_A));

      expect(result.current.activeProject).toMatchObject(PROJECT_A);
      expect(storedValues().some((v) => v?.includes(PROJECT_A.id))).toBe(true);
      expect(window.localStorage.length).toBe(0);
    });

    test("restaura o projeto ativo da sessão ao montar", () => {
      const first = setup();
      act(() => first.result.current.selectProject(PROJECT_A));
      first.unmount();

      const { result } = setup();

      expect(result.current.activeProject).toMatchObject(PROJECT_A);
    });

    test("trocar substitui o projeto ativo", () => {
      const { result } = setup();

      act(() => result.current.selectProject(PROJECT_A));
      act(() => result.current.selectProject(PROJECT_B));

      expect(result.current.activeProject.id).toBe(PROJECT_B.id);
    });

    test("ignora projeto com id inválido (R6)", () => {
      const { result } = setup();

      act(() => result.current.selectProject({ id: "PRJ 2026", name: "x" }));

      expect(result.current.activeProject).toBeNull();
      expect(storedValues()).toHaveLength(0);
    });

    test("clearProject limpa estado e sessionStorage", () => {
      const { result } = setup();
      act(() => result.current.selectProject(PROJECT_A));

      act(() => result.current.clearProject());

      expect(result.current.activeProject).toBeNull();
      expect(storedValues().some((v) => v?.includes(PROJECT_A.id))).toBe(false);
    });

    test("logout (usuário nulo) limpa o projeto ativo", () => {
      const { result, rerender } = setup();
      act(() => result.current.selectProject(PROJECT_A));

      useAuth.mockReturnValue({ user: null });
      rerender();

      expect(result.current.activeProject).toBeNull();
      expect(storedValues().some((v) => v?.includes(PROJECT_A.id))).toBe(false);
    });
  });

  describe("loadProjects", () => {
    test("loading e depois success com a lista", async () => {
      let resolve;
      api.execute.project.read.mockReturnValue(
        new Promise((r) => {
          resolve = r;
        }),
      );
      const { result } = setup();

      let promise;
      act(() => {
        promise = result.current.loadProjects();
      });

      expect(result.current.status).toBe("loading");

      await act(async () => {
        resolve({ data: [PROJECT_A, PROJECT_B], total: 2 });
        await promise;
      });

      expect(result.current.status).toBe("success");
      expect(result.current.projects).toHaveLength(2);
    });

    test("lista vazia resulta em status empty", async () => {
      api.execute.project.read.mockResolvedValue({ data: [], total: 0 });
      const { result } = setup();

      await act(() => result.current.loadProjects());

      expect(result.current.status).toBe("empty");
      expect(result.current.projects).toEqual([]);
    });

    test("corpo com status_code de erro resulta em status error", async () => {
      api.execute.project.read.mockResolvedValue({
        name: "ServiceError",
        message: "Serviço indisponível",
        status_code: 503,
      });
      const { result } = setup();

      await act(() => result.current.loadProjects());

      expect(result.current.status).toBe("error");
      expect(result.current.error).toBeTruthy();
    });

    test("exceção na chamada resulta em status error", async () => {
      api.execute.project.read.mockRejectedValue(new Error("rede"));
      const { result } = setup();

      await act(() => result.current.loadProjects());

      await waitFor(() => expect(result.current.status).toBe("error"));
    });
  });
});
