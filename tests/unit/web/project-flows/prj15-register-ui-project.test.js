import { render, screen } from "@testing-library/react";

import { useProject, useActiveProject } from "hooks/use-project";
import { useProcessRegister } from "hooks/use-process-register";

import ProcessRegister from "components/container/process-register";
import QRCode from "components/ui/qr-code";
import CardItems from "components/ui/card/card-items";

jest.mock("components/layout-page", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));
jest.mock("components/ui/modal/qr-code-modal/qr-code-register", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("components/ui/qr-code/qr-code-camera", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("hooks/use-process-register", () => ({
  useProcessRegister: jest.fn(),
}));
jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
  useActiveProject: jest.fn(),
}));
jest.mock("hooks/qr-code-context", () => ({
  useQRCode: () => ({
    setScannerLocked: jest.fn(),
    setCurrentSpool: jest.fn(),
    setOpenQRCode: jest.fn(),
    setResult: jest.fn(),
    setSpool: jest.fn(),
  }),
}));
jest.mock("hooks/alert-context", () => ({
  useAlert: () => ({ setMessage: jest.fn(), setIsOpen: jest.fn() }),
}));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { project: { read: jest.fn() } } },
}));
jest.mock("auth/auth-context", () => ({ useAuth: jest.fn() }));

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora Norte" };

describe("PRJ-15 | Cadastro: faixa do projeto ativo", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useProject.mockReturnValue({ activeProject: PROJECT_A });
    useProcessRegister.mockReturnValue({
      currentSpool: null,
      itens: [],
      spool: null,
      loading: false,
      openQRCode: false,
      activeProject: PROJECT_A,
      openModalQRCode: jest.fn(),
      handleConfirmClear: jest.fn(),
      handleCreateRegister: jest.fn(),
    });
  });

  test("ProcessRegister exibe a faixa Projeto ativo sem Trocar projeto", () => {
    render(<ProcessRegister title="Cadastro" info="info" route="register" />);

    expect(screen.getByText("Projeto ativo")).toBeInTheDocument();
    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Trocar/i }),
    ).not.toBeInTheDocument();
  });
});

describe("PRJ-15 | Modal QRCode com faixa do projeto", () => {
  test("QRCode com project exibe a faixa Projeto ativo", () => {
    render(<QRCode project={PROJECT_A} />);

    expect(screen.getByText("Projeto ativo")).toBeInTheDocument();
    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();
  });

  test("QRCode sem project não exibe a faixa", () => {
    useActiveProject.mockReturnValue(null);

    render(<QRCode />);

    expect(screen.queryByText("Projeto ativo")).not.toBeInTheDocument();
  });

  test("QRCode sem prop usa o projeto ativo no bloco Projeto ativo do cabeçalho", () => {
    useActiveProject.mockReturnValue(PROJECT_A);

    render(<QRCode />);

    expect(screen.getByRole("status")).toHaveTextContent("Projeto ativo");
    expect(screen.getByRole("status")).toHaveTextContent(PROJECT_A.id);
  });
});

describe("PRJ-15 | ProjectTag nos cards de itens", () => {
  const item = {
    codigo: "SP041400049028",
    status: "Em execução",
    status_acronym: "EX",
    description: "Carretel FS+FF 14pol",
    dateStart: "20260812",
    timeStart: "08:00",
    dateEnd: "",
    timeEnd: "",
    history: [],
  };

  test("mostra a tag com o ID completo quando o item tem projeto", () => {
    render(<CardItems items={[{ ...item, project: PROJECT_A }]} />);

    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();
  });

  test("sem projeto no item não mostra tag", () => {
    render(<CardItems items={[{ ...item, project: null }]} />);

    expect(screen.queryByText(PROJECT_A.id)).not.toBeInTheDocument();
  });
});
