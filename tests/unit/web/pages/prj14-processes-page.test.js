import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";

import { useProject } from "hooks/use-project";
import { MenuProvider } from "hooks/menu-context";

import Modules from "pages/processes";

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

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora Norte" };

describe("PRJ-14 | página /processes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    usePathname.mockReturnValue("/processes");
    useProject.mockReturnValue({
      activeProject: PROJECT_A,
      projects: [PROJECT_A],
      status: "success",
      error: null,
      selectProject: jest.fn(),
      clearProject: jest.fn(),
      loadProjects: jest.fn(),
    });
  });

  function setup() {
    return render(
      <MenuProvider>
        <Modules />
      </MenuProvider>,
    );
  }

  test("mostra o banner do projeto ativo e o link Início", () => {
    setup();

    expect(screen.getByText("Projeto ativo")).toBeInTheDocument();
    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Início/i })).toHaveAttribute(
      "href",
      "/",
    );
  });

  test.each(["Cadastro", "Caldeiraria", "Revestimento", "Pintura"])(
    "mostra o card do módulo %s",
    (name) => {
      setup();

      expect(screen.getByText(name)).toBeInTheDocument();
    },
  );

  test("não mostra Validar QRCode entre os módulos", () => {
    setup();

    expect(screen.queryByText("Validar QRCode")).not.toBeInTheDocument();
  });
});
