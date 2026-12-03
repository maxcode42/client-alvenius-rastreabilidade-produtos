import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";

import MenuSelect from "components/ui/modal/menu-select";

function setup(props = {}) {
  const actionClose = jest.fn();

  render(
    <MenuSelect
      title="Selecione"
      message="Escolha uma opção"
      openAlert
      actionClose={actionClose}
      {...props}
    >
      <span>conteúdo do modal</span>
    </MenuSelect>,
  );

  return { actionClose };
}

describe("menu-select (caracterização do comportamento atual)", () => {
  test("renderiza título, mensagem e filhos", () => {
    setup();

    expect(
      screen.getByRole("heading", { name: "Selecione" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Escolha uma opção")).toBeInTheDocument();
    expect(screen.getByText("conteúdo do modal")).toBeInTheDocument();
  });

  test("tem dois botões chamados Fechar: X do cabeçalho e rodapé", () => {
    setup();

    const buttons = screen.getAllByRole("button");

    expect(buttons).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Fechar" })).toHaveLength(2);
  });

  test("Fechar e X chamam actionClose", async () => {
    const { actionClose } = setup();
    const [iconButton, footerButton] = screen.getAllByRole("button", {
      name: "Fechar",
    });

    await userEvent.click(iconButton);
    await userEvent.click(footerButton);

    expect(actionClose).toHaveBeenCalledTimes(2);
  });

  test("renderiza como dialog modal acessível", () => {
    setup();

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Selecione");
  });

  test("openAlert é ignorado: o controle de exibição é de quem monta o componente", () => {
    render(
      <MenuSelect
        title="t"
        message="m"
        openAlert={false}
        actionClose={() => {}}
      >
        <span>filho</span>
      </MenuSelect>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
