import userEvent from "@testing-library/user-event";
import { render, screen, act } from "libs/test-utils";

import { mockedUseAuth } from "tests/mocks/index.js";

import Login from "pages/login";
import { STATUS_CODE } from "types/status-code";
import { useProject, useActiveProject } from "hooks/use-project";
import { mockMatchMedia } from "tests/helpers/match-media";
import { buildProjectState } from "tests/helpers/project-state";

jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
  useActiveProject: jest.fn(),
}));

describe("Login (Page)", () => {
  const signInMock = jest.fn();
  const user = userEvent.setup();
  const userName = process.env.USERNAME_TEST;
  const userPassword = process.env.PASSWORD_TEST;

  function renderLogin() {
    render(<Login />);

    return {
      inputName: screen.getByLabelText(/usuário/i),
      inputPassword: screen.getByLabelText(/senha/i),
      buttonLogin: screen.getByRole("button", {
        name: /entrar/i,
      }),
    };
  }

  async function fillLoginForm(username = userName, password = userPassword) {
    await user.type(screen.getByLabelText(/usuário/i), username);
    await user.type(screen.getByLabelText(/senha/i), password);
  }

  beforeEach(() => {
    jest.clearAllMocks();
    mockMatchMedia(false);
    useProject.mockReturnValue(buildProjectState());
    useActiveProject.mockReturnValue(null);

    mockedUseAuth.mockReturnValue({
      user: null,
      isAuthenticated: false,
      signIn: signInMock,
      logout: jest.fn(),
    });
  });

  describe("Default user", () => {
    test("should render login form", () => {
      const { inputName, inputPassword, buttonLogin } = renderLogin();

      expect(inputName).toBeVisible();
      expect(inputPassword).toBeVisible();
      expect(buttonLogin).toBeVisible();
      expect(buttonLogin).toBeEnabled();
    });

    test("with valid session and form submission success", async () => {
      const { inputName, inputPassword, buttonLogin } = renderLogin();

      await fillLoginForm();

      expect(inputName).toHaveValue(userName);
      expect(inputPassword).toHaveValue(userPassword);

      await user.click(buttonLogin);

      expect(signInMock).toHaveBeenCalledTimes(1);

      expect(signInMock).toHaveBeenCalledWith(
        expect.objectContaining({
          username: userName,
          password: userPassword,
        }),
      );
    });

    test("should show validation messages when fields are empty", async () => {
      const { buttonLogin } = renderLogin();

      await user.click(buttonLogin);

      expect(
        screen.getByText(/usuário deve conter formato válido/i),
      ).toBeVisible();

      expect(screen.getByText(/campo senha não pode ser vazio/i)).toBeVisible();

      expect(signInMock).not.toHaveBeenCalled();
    });

    test("should show loading state when submitting form", async () => {
      signInMock.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 200)),
      );

      const { buttonLogin } = renderLogin();

      await fillLoginForm();

      await user.click(buttonLogin);

      expect(screen.getByText(/entrando/i)).toBeVisible();
      expect(buttonLogin).toBeDisabled();
    });

    test("should prevent multiple submissions while loading", async () => {
      let resolveSignIn;

      signInMock.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveSignIn = resolve;
          }),
      );

      const { buttonLogin } = renderLogin();

      await fillLoginForm();

      await user.click(buttonLogin);
      await user.click(buttonLogin);

      expect(signInMock).toHaveBeenCalledTimes(1);

      await act(async () => {
        resolveSignIn({
          status_code: STATUS_CODE.SUCCESS,
        });
      });
    });

    test("should show unauthorized messages when login fails", async () => {
      signInMock.mockResolvedValue({
        status_code: STATUS_CODE.UNAUTHORIZED,
        message: "Usuário inválido",
        action: "Senha inválida",
      });

      const { buttonLogin } = renderLogin();

      await fillLoginForm("wrong_user", "wrong_pass");

      await user.click(buttonLogin);

      expect(await screen.findByText(/usuário inválido/i)).toBeVisible();

      expect(await screen.findByText(/senha inválida/i)).toBeVisible();

      expect(signInMock).toHaveBeenCalledTimes(1);
    });

    test("should show generic error when signIn throws exception", async () => {
      signInMock.mockRejectedValue(new Error("Server error"));

      const { buttonLogin } = renderLogin();

      await fillLoginForm();

      await user.click(buttonLogin);

      expect(await screen.findByText(/erro ao realizar login/i)).toBeVisible();

      expect(signInMock).toHaveBeenCalledTimes(1);
    });
  });

  describe("Version Display", () => {
    test("should display application version on login page", () => {
      renderLogin();

      const appVersion = process.env.NEXT_PUBLIC_APP_VERSION;
      expect(appVersion).toBeDefined();
      expect(appVersion).toMatch(/^v\d+\.\d+\.\d+/);

      const versionElements = screen.getAllByText(new RegExp(appVersion, "i"));
      expect(versionElements.length).toBeGreaterThanOrEqual(1);
      expect(versionElements[0]).toBeVisible();
    });

    test("should display version in the correct format", () => {
      renderLogin();

      expect(process.env.NEXT_PUBLIC_APP_VERSION).toBeDefined();

      const versionElements = screen.getAllByText(
        new RegExp(process.env.NEXT_PUBLIC_APP_VERSION, "i"),
      );

      expect(versionElements.length).toBeGreaterThanOrEqual(1);
      expect(versionElements[0]).toBeInTheDocument();
      expect(versionElements[0].textContent).toContain(
        process.env.NEXT_PUBLIC_APP_VERSION,
      );
    });
  });
});
