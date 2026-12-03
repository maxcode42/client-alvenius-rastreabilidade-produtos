import userEvent from "@testing-library/user-event";
import { render, screen, within } from "@testing-library/react";

import ProjectCard from "components/ui/project/project-card";
import ProjectsModal from "components/ui/project/projects-modal";

const PROJECT_A = {
  id: "PRJ-2026-0414",
  number: "0001",
  status: "Execução",
  code: "PRJ-2026-0414",
  name: "Adutora Industrial",
  client: "Usina Paraná Bioenergia S.A.",
  dateStart: "20260812",
  dateForecast: "20261218",
  description: "Spools em aço carbono",
  spools: { total: 40, done: 24, percent: 60 },
};
const PROJECT_B = {
  ...PROJECT_A,
  id: "PRJ-2026-0427",
  code: "PRJ-2026-0427",
  name: "Estação Norte",
  number: "0002",
};

describe("ProjectCard", () => {
  test("mostra dados do projeto e progresso", () => {
    render(<ProjectCard project={PROJECT_A} index={0} onSelect={() => {}} />);

    const option = screen.getByRole("option");

    expect(option).toHaveTextContent("Adutora Industrial");
    expect(option).toHaveTextContent("Usina Paraná Bioenergia S.A.");
    expect(option).toHaveTextContent("Execução");
    expect(option).toHaveTextContent("PRJ-2026-0414");
    expect(option).toHaveTextContent("Spools em aço carbono");
    expect(option).toHaveTextContent("24 / 40 (60%)");
    expect(within(option).getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "60",
    );
  });

  test("card inteiro seleciona por clique, Enter e Espaço", async () => {
    const onSelect = jest.fn();
    render(<ProjectCard project={PROJECT_A} index={0} onSelect={onSelect} />);
    const option = screen.getByRole("option");

    expect(option).toHaveAttribute("tabindex", "0");

    await userEvent.click(option);
    option.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");

    expect(onSelect).toHaveBeenCalledTimes(3);
    expect(onSelect).toHaveBeenCalledWith(PROJECT_A);
  });

  test("não tem botões Confirmar/Cancelar nem outros botões", () => {
    render(<ProjectCard project={PROJECT_A} index={0} onSelect={() => {}} />);

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  test("aria-selected reflete o projeto atual e há foco visível", () => {
    const { rerender } = render(
      <ProjectCard project={PROJECT_A} index={0} onSelect={() => {}} />,
    );
    expect(screen.getByRole("option")).toHaveAttribute(
      "aria-selected",
      "false",
    );
    expect(screen.getByRole("option").className).toMatch(/focus-visible:/);

    rerender(
      <ProjectCard
        project={PROJECT_A}
        index={0}
        selected
        onSelect={() => {}}
      />,
    );
    expect(screen.getByRole("option")).toHaveAttribute("aria-selected", "true");
  });

  test("tolera campos ausentes", () => {
    render(
      <ProjectCard project={{ id: "PRJ-1" }} index={0} onSelect={() => {}} />,
    );

    expect(screen.getByRole("option")).toHaveTextContent("PRJ-1");
  });
});

describe("ProjectsModal", () => {
  function setup(props = {}) {
    const handlers = { onSelect: jest.fn(), onClose: jest.fn() };

    render(
      <ProjectsModal
        isOpen
        status="success"
        projects={[PROJECT_A, PROJECT_B]}
        activeProject={PROJECT_A}
        {...handlers}
        {...props}
      />,
    );

    return handlers;
  }

  test("lista projetos em listbox e marca o atual", () => {
    setup();

    const listbox = screen.getByRole("listbox");
    const options = within(listbox).getAllByRole("option");

    expect(options).toHaveLength(2);
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    expect(options[1]).toHaveAttribute("aria-selected", "false");
  });

  test("clicar no card seleciona e fecha", async () => {
    const { onSelect, onClose } = setup();

    await userEvent.click(screen.getAllByRole("option")[1]);

    expect(onSelect).toHaveBeenCalledWith(PROJECT_B);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("projeto já selecionado fica desabilitado e não seleciona", async () => {
    const { onSelect, onClose } = setup();
    const [selected, other] = screen.getAllByRole("option");

    expect(selected).toHaveAttribute("aria-disabled", "true");
    expect(other).not.toHaveAttribute("aria-disabled");
    expect(within(selected).getByText("Selecionado")).toBeInTheDocument();

    await userEvent.click(selected);
    selected.focus();
    await userEvent.keyboard("{Enter}");

    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(other);

    expect(onSelect).toHaveBeenCalledWith(PROJECT_B);
  });

  test("só tem botões de fechar, sem Confirmar/Cancelar", async () => {
    const { onClose } = setup();

    const buttons = screen.getAllByRole("button");

    buttons.forEach((button) => expect(button).toHaveAccessibleName(/fechar/i));
    expect(
      screen.queryByRole("button", { name: /confirmar|cancelar/i }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("loading mostra status carregando com Fechar", () => {
    setup({ status: "loading", projects: [] });

    expect(screen.getByRole("status")).toHaveTextContent(/carregando/i);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument();
  });

  test("vazio mostra orientação e Fechar", () => {
    setup({ status: "empty", projects: [] });

    expect(screen.getByText(/nenhum projeto/i)).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument();
  });

  test("erro mostra alerta com a mensagem e Fechar", () => {
    setup({ status: "error", projects: [], error: "Serviço indisponível" });

    expect(screen.getByRole("alert")).toHaveTextContent("Serviço indisponível");
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument();
  });

  test("fechado não exibe a lista", () => {
    setup({ isOpen: false });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
