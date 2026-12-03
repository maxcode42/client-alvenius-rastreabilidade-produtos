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

  test("tem dois botões: X de fechar e Fechar", () => {
    setup();

    const buttons = screen.getAllByRole("button");

    expect(buttons).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument();
  });

  test("Fechar e X chamam actionClose", async () => {
    const { actionClose } = setup();
    const [iconButton] = screen.getAllByRole("button");

    await userEvent.click(iconButton);
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(actionClose).toHaveBeenCalledTimes(2);
  });

  test("openAlert controla a visibilidade do painel", () => {
    const { container } = render(
      <MenuSelect
        title="t"
        message="m"
        openAlert={false}
        actionClose={() => {}}
      >
        <span>filho</span>
      </MenuSelect>,
    );

    expect(container.querySelector(".pointer-events-none")).not.toBeNull();
    expect(container.querySelector(".opacity-100")).toBeNull();
  });

  test("openAlert true torna o painel visível", () => {
    const { container } = render(
      <MenuSelect title="t" message="m" openAlert actionClose={() => {}}>
        <span>filho</span>
      </MenuSelect>,
    );

    expect(container.querySelector(".opacity-100")).not.toBeNull();
    expect(container.querySelector(".pointer-events-none")).toBeNull();
  });
});
