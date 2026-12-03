import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";

import { useAuth } from "auth/auth-context";
import { useProject } from "hooks/use-project";
import { MenuProvider } from "hooks/menu-context";

import Header from "components/header";
import { mockMatchMedia } from "tests/helpers/match-media";

jest.mock("auth/auth-context", () => ({ useAuth: jest.fn() }));
jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
}));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { project: { read: jest.fn() } } },
}));

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora Norte" };

let signOut;
let project;

function setup() {
  return render(
    <MenuProvider>
      <Header title />
    </MenuProvider>,
  );
}

describe("PRJ-14 | Header/drawer com projeto ativo", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMatchMedia(false);
    usePathname.mockReturnValue("/register");
    signOut = jest.fn().mockResolvedValue(undefined);
    useAuth.mockReturnValue({ user: { id: 1, username: "user" }, signOut });
    project = {
      activeProject: PROJECT_A,
      projects: [PROJECT_A],
      status: "success",
      error: null,
      selectProject: jest.fn(),
      clearProject: jest.fn(),
      loadProjects: jest.fn(),
    };
    useProject.mockReturnValue(project);
  });

  test("não exibe linha de projeto nem Trocar projeto no header", () => {
    setup();

    expect(screen.queryByText(PROJECT_A.id)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Trocar projeto" }),
    ).not.toBeInTheDocument();
  });

  test("com projeto ativo exibe Validar QRCode e os demais itens do menu", () => {
    setup();

    expect(screen.getByText("Validar QRCode")).toBeInTheDocument();
    expect(screen.getByText("Cadastro")).toBeInTheDocument();
  });

  test("Processos aparece logo após Início no menu, fora da Home", () => {
    setup();

    const labels = screen
      .getAllByText(/^(Início|Processos|Cadastro)$/)
      .map((el) => el.textContent);

    expect(labels.indexOf("Início")).toBeGreaterThanOrEqual(0);
    expect(labels.indexOf("Processos")).toBe(labels.indexOf("Início") + 1);
    expect(screen.getAllByText("Processos")[0].closest("a")).toHaveAttribute(
      "href",
      "/processes",
    );
  });

  test("na Home sem projeto ativo o menu não exibe Processos", () => {
    usePathname.mockReturnValue("/");
    useProject.mockReturnValue({ ...project, activeProject: null });

    setup();

    expect(
      screen.getByText("Processos").closest('[aria-hidden="true"]'),
    ).not.toBeNull();
  });

  test("Sair limpa o projeto ativo (R5) e encerra a sessão", async () => {
    setup();

    await userEvent.click(screen.getByRole("button", { name: /Sair/i }));

    expect(project.clearProject).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
