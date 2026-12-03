import userEvent from "@testing-library/user-event";
import { render, screen, within } from "@testing-library/react";
import { usePathname, useRouter } from "next/navigation";

import { useProject } from "hooks/use-project";
import { MenuProvider } from "hooks/menu-context";

import Home from "pages/index";

jest.mock("auth/auth-with", () => ({
  __esModule: true,
  default: (Page) => Page,
}));
jest.mock("components/layout-page", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));
jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
}));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { project: { read: jest.fn() } } },
}));
jest.mock("auth/auth-context", () => ({ useAuth: jest.fn() }));

const PROJECT_A = {
  id: "PRJ-2026-0414",
  code: "PRJ-2026-0414",
  name: "Adutora Norte",
  status: "Em execução",
};
const PROJECT_B = {
  id: "PRJ-2026-0427",
  code: "PRJ-2026-0427",
  name: "Estação Sul",
  status: "Concluído",
};

function mockProject(overrides = {}) {
  const state = {
    activeProject: null,
    projects: [],
    status: "idle",
    error: null,
    selectProject: jest.fn(),
    clearProject: jest.fn(),
    loadProjects: jest.fn(),
    ...overrides,
  };

  useProject.mockReturnValue(state);

  return state;
}

function setup() {
  return render(
    <MenuProvider>
      <Home />
    </MenuProvider>,
  );
}

async function openModal() {
  await userEvent.click(
    screen.getByRole("button", { name: /Listar Projetos/i }),
  );
}

describe("PRJ-14 | Home pós-login (Listar Projetos)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    usePathname.mockReturnValue("/");
  });

  test("com projeto ativo mostra Listar Projetos e Validar QRCode", () => {
    mockProject({ activeProject: PROJECT_A });

    setup();

    expect(
      screen.getByRole("button", { name: /Listar Projetos/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Validar QRCode")).toBeInTheDocument();
    expect(screen.getByText(/Ir para site Alvenius/i)).toBeInTheDocument();
  });

  test("a Home tem 3 cards: Listar projetos, Validar QRCode e site Alvenius", () => {
    mockProject({ activeProject: PROJECT_A });

    setup();

    expect(screen.getByText(/Ir para site Alvenius/i)).toBeInTheDocument();
    expect(screen.getByText("Validar QRCode")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Listar Projetos/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Cadastro")).not.toBeInTheDocument();
    expect(screen.queryByText("Transferência")).not.toBeInTheDocument();
  });

  test("escolher um projeto navega para /processes", async () => {
    const push = jest.fn();
    useRouter.mockReturnValue({ push });
    mockProject({ status: "success", projects: [PROJECT_A, PROJECT_B] });

    setup();
    await openModal();

    await userEvent.click(
      within(screen.getByRole("dialog")).getByText(PROJECT_B.name),
    );

    expect(push).toHaveBeenCalledWith("/processes");
  });

  test("Listar Projetos carrega os projetos e abre a modal de seleção", async () => {
    const state = mockProject({
      activeProject: PROJECT_A,
      status: "success",
      projects: [PROJECT_A, PROJECT_B],
    });

    setup();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: /Listar Projetos/i }),
    );

    expect(state.loadProjects).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  test("sem projeto ativo mostra o aviso e não abre a modal sozinha", async () => {
    const state = mockProject({ status: "idle" });

    setup();

    expect(
      screen.getByText(
        'Nenhum projeto selecionado. Clique em "Listar projetos" para selecionar.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(state.loadProjects).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: /Listar Projetos/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Validar QRCode")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: /Listar Projetos/i }),
    );

    expect(state.loadProjects).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  test("com projeto ativo mostra a faixa Projeto ativo com Trocar projeto", async () => {
    const state = mockProject({
      activeProject: PROJECT_A,
      status: "success",
      projects: [PROJECT_A, PROJECT_B],
    });

    setup();

    expect(screen.getByText("Projeto")).toBeInTheDocument();
    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Trocar projeto" }),
    );

    expect(state.loadProjects).toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  describe("estados da modal", () => {
    test("carregando", async () => {
      mockProject({ status: "loading" });

      setup();
      await openModal();

      expect(screen.getByText(/Carregando projetos/)).toBeInTheDocument();
    });

    test("vazio", async () => {
      mockProject({ status: "empty" });

      setup();
      await openModal();

      expect(
        screen.getByText(/Nenhum projeto cadastrado/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Procure o responsável pelo cadastro/i),
      ).toBeInTheDocument();
    });

    test("erro", async () => {
      mockProject({ status: "error", error: "Falha ao listar" });

      setup();
      await openModal();

      expect(screen.getByRole("alert")).toHaveTextContent("Falha ao listar");
    });

    test("card seleciona o projeto e fecha a modal", async () => {
      const state = mockProject({
        status: "success",
        projects: [PROJECT_A, PROJECT_B],
      });

      setup();
      await openModal();
      const dialog = screen.getByRole("dialog");

      await userEvent.click(within(dialog).getByText(PROJECT_B.name));

      expect(state.selectProject).toHaveBeenCalledWith(PROJECT_B);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
