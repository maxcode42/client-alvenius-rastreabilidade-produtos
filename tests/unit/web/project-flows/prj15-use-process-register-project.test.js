import { act, renderHook } from "@testing-library/react";
import { usePathname } from "next/navigation";

import api from "infra/provider/api-web";
import { useProject } from "hooks/use-project";

import { useProcessRegister } from "hooks/use-process-register";
import {
  PROJECT_A,
  buildAlertContextMock,
  buildQRCodeContextMock,
} from "tests/helpers/domain-fixtures";

const mockQRCode = buildQRCodeContextMock({
  currentSpool: { codigo: "SP041500345003", descricao: "Carretel" },
  itens: [{ codigo: "FLW1", descricao: "Flange" }],
});
const mockAlert = buildAlertContextMock();

jest.mock("hooks/qr-code-context", () => ({ useQRCode: () => mockQRCode }));
jest.mock("hooks/alert-context", () => ({ useAlert: () => mockAlert }));
jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
}));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { register: { create: jest.fn() } } },
}));
jest.mock("auth/auth-context", () => ({ useAuth: jest.fn() }));

function setup() {
  return renderHook(() => useProcessRegister({ route: "register" }));
}

describe("PRJ-15 | use-process-register com projeto ativo (R1)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    usePathname.mockReturnValue("/register");
    api.execute.register.create.mockResolvedValue({
      status_code: 201,
      message: "Registro importado com sucesso",
    });
  });

  test("envia o projectId do projeto ativo no cadastro", async () => {
    useProject.mockReturnValue({ activeProject: PROJECT_A });

    const { result } = setup();

    await act(async () => {
      await result.current.handleCreateRegister({ preventDefault: jest.fn() });
    });

    expect(api.execute.register.create).toHaveBeenCalledWith({
      data: {
        spool: mockQRCode.currentSpool,
        itens: mockQRCode.itens,
        projectId: PROJECT_A.id,
      },
    });
  });

  test("sem projeto ativo não chama a API de cadastro e informa o usuário", async () => {
    useProject.mockReturnValue({ activeProject: null });

    const { result } = setup();

    await act(async () => {
      await result.current.handleCreateRegister({ preventDefault: jest.fn() });
    });

    expect(api.execute.register.create).not.toHaveBeenCalled();
    expect(mockAlert.showAlert).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringMatching(/projeto/i),
      }),
    );
  });

  test("expõe o projeto ativo para a tela", () => {
    useProject.mockReturnValue({ activeProject: PROJECT_A });

    const { result } = setup();

    expect(result.current.activeProject).toEqual(PROJECT_A);
  });
});
