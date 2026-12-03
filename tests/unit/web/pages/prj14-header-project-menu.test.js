import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";

import { useAuth } from "auth/auth-context";
import { useProject } from "hooks/use-project";
import { MenuProvider } from "hooks/menu-context";

import Header from "components/header";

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

  test("mostra o ID do projeto ativo e o botão Trocar projeto", () => {
    setup();

    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Trocar projeto" }),
    ).toBeInTheDocument();
  });

  test("Trocar projeto carrega a lista e abre a modal de seleção", async () => {
    setup();

    await userEvent.click(
      screen.getByRole("button", { name: "Trocar projeto" }),
    );

    expect(project.loadProjects).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  test("não exibe Validar QRCode no menu do projeto", () => {
    setup();

    expect(screen.queryByText("Validar QRCode")).not.toBeInTheDocument();
    expect(screen.getByText("Cadastro")).toBeInTheDocument();
  });

  test("Sair limpa o projeto ativo (R5) e encerra a sessão", async () => {
    setup();

    await userEvent.click(screen.getByRole("button", { name: /Sair/i }));

    expect(project.clearProject).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
