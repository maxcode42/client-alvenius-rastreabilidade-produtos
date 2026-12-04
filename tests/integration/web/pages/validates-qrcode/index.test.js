import userEvent from "@testing-library/user-event";
import { act, render, screen, waitFor } from "libs/test-utils";

import {
  mockedUseAuth,
  mockQRCodeBase,
  mockAlertBase,
  startMock,
} from "tests/mocks/index.js";

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/validates-qrcode",
  useSearchParams: () => ({
    get: jest.fn(),
    has: jest.fn(),
  }),
}));

import ValidatesQrcode from "pages/validates-qrcode";
import { useProject, useActiveProject } from "hooks/use-project";
import { mockMatchMedia } from "tests/helpers/match-media";
import { buildProjectState } from "tests/helpers/project-state";

jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
  useActiveProject: jest.fn(),
}));

describe("QRCode page rendering and functionalities (Page)", () => {
  const signInMock = jest.fn();
  const user = userEvent.setup();

  beforeEach(() => {
    jest.clearAllMocks();
    mockMatchMedia(false);
    useProject.mockReturnValue(buildProjectState());
    useActiveProject.mockReturnValue(null);

    mockedUseAuth.mockReturnValue({
      user: {
        id: 1,
        username: "user_name",
      },
      isAuthenticated: true,
      signIn: signInMock,
      logout: jest.fn(),
    });

    mockQRCodeBase();
    mockAlertBase();
  });

  describe("Authenticated user", () => {
    test("should render the QRCode page", () => {
      mockQRCodeBase({
        openQRCodeBase: false,
        openQRCode: false,
      });
      mockAlertBase({
        isOpen: false,
        message: null,
      });

      render(<ValidatesQrcode />);

      expect(screen.getByText(/Leitor de QRCode/i)).toBeVisible();
      expect(
        screen.getByText(/Ler o QRCode do Spool e Componentes/i),
      ).toBeVisible();
      expect(
        screen.getByText(/Verificar os campos e dados, validar o QRCode/i),
      ).toBeVisible();

      expect(screen.getByRole("button", { name: /ler qrcode/i })).toBeVisible();
      expect(
        screen.getAllByRole("button", { name: /^fechar$/i })[0],
      ).toBeVisible();

      expect(screen.getByText(/último qrcode lido:/i)).toBeVisible();
      expect(screen.getByText(/aguardando leitura/i)).toBeVisible();
    });

    test("should render QRCode camera container when active", async () => {
      mockQRCodeBase({
        openQRCodeBase: true,
        openQRCode: true,
      });

      render(<ValidatesQrcode />);

      expect(screen.getByTestId("qr-reader")).toBeInTheDocument();
      expect(startMock).toHaveBeenCalledTimes(1);

      // deixa o start assíncrono da câmera assentar dentro do act
      await act(async () => {
        await Promise.resolve();
      });
    });

    test("should open QRCode camera when clicking 'Ler QRCode'", async () => {
      const setOpenQRCodeMock = jest.fn();

      mockQRCodeBase({
        openQRCodeBase: false,
        openQRCode: false,
        setOpenQRCode: setOpenQRCodeMock,
      });

      render(<ValidatesQrcode />);

      // a câmera inicia parada: não abre sozinha ao montar
      expect(setOpenQRCodeMock).not.toHaveBeenCalledWith(true);

      const callsOnMount = setOpenQRCodeMock.mock.calls.length;

      const button = screen.getByRole("button", { name: /ler qrcode/i });

      await user.click(button);

      expect(setOpenQRCodeMock).toHaveBeenCalledTimes(callsOnMount + 1);
      expect(setOpenQRCodeMock).toHaveBeenLastCalledWith(true);

      mockQRCodeBase({
        openQRCodeBase: true,
        openQRCode: true,
      });

      await waitFor(() => {
        const readers = screen.getAllByTestId("qr-reader");
        expect(readers).toHaveLength(1);
      });
    });

    test("should not start camera automatically in initial state", () => {
      mockQRCodeBase({
        openQRCodeBase: false,
        openQRCode: false,
      });

      render(<ValidatesQrcode />);

      expect(startMock).not.toHaveBeenCalled();
    });
  });
});
