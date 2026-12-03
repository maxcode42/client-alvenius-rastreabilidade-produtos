import { render, screen, within } from "libs/test-utils";

import {
  mockedUseAuth,
  mockQRCodeBase,
  mockAlertBase,
} from "tests/mocks/index.js";

import Home from "pages/index";
import { useProject, useActiveProject } from "hooks/use-project";
import { mockMatchMedia } from "tests/helpers/match-media";
import { buildProjectState } from "tests/helpers/project-state";

jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
  useActiveProject: jest.fn(),
}));

describe("Home (Page)", () => {
  const signInMock = jest.fn();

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
  describe("Default user", () => {
    test("should render home with the three cards for valid session", async () => {
      mockQRCodeBase({
        openQRCodeBase: false,
        openQRCode: false,
      });
      mockAlertBase({
        isOpen: false,
        message: null,
      });

      render(<Home />);

      expect(screen.getByText(/clique no que deseja fazer/i)).toBeVisible();
      expect(
        screen.getAllByText(/rastreio de produtos/i).length,
      ).toBeGreaterThan(0);

      const main = screen.getByRole("main");

      expect(
        within(main).getByRole("button", { name: /listar projetos/i }),
      ).toBeEnabled();
      expect(
        within(main).getByRole("link", { name: /validar qrcode/i }),
      ).toHaveAttribute("href", "/validates-qrcode");
      expect(
        within(main).getByRole("link", { name: /ir para site alvenius/i }),
      ).toHaveAttribute("href", "https://alvenius.ind.br/");
      expect(within(main).getAllByRole("listitem")).toHaveLength(3);
      expect(within(main).getByRole("status")).toHaveTextContent(
        /nenhum projeto selecionado/i,
      );
    });
  });
});
