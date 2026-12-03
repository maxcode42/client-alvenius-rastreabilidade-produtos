import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";

import ProjectTag from "components/ui/project/project-tag";
import ProjectBanner from "components/ui/project/project-banner";
import ProjectCounters from "components/ui/project/project-counters";

const LONG_ID = "PRJ-2026-0414-ABCDEFGHIJ-12";
const LONG_NAME = "Adutora Industrial Usina Paraná com nome bastante extenso";

describe("ProjectTag", () => {
  test("exibe o ID completo em elemento próprio, sem truncar", () => {
    render(<ProjectTag project={{ id: LONG_ID, name: "Adutora" }} />);

    const id = screen.getByText(LONG_ID);

    expect(id).toBeInTheDocument();
    expect(id).not.toHaveClass("truncate");
  });

  test("nome acompanha o ID e é o único truncável, com title", () => {
    render(<ProjectTag project={{ id: "PRJ-2026-0414", name: LONG_NAME }} />);

    const name = screen.getByText(LONG_NAME);

    expect(name).toHaveClass("truncate");
    expect(name).toHaveAttribute("title", LONG_NAME);
    expect(screen.getByText("PRJ-2026-0414")).not.toHaveClass("truncate");
  });

  test("sem nome mostra só o ID", () => {
    render(<ProjectTag project={{ id: "PRJ-1" }} />);

    expect(screen.getByText("PRJ-1")).toBeInTheDocument();
  });

  test.each([null, undefined])("não renderiza com projeto %p", (project) => {
    const { container } = render(<ProjectTag project={project} />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe("ProjectBanner", () => {
  const project = { id: "PRJ-2026-0414", name: LONG_NAME };

  test("mostra rótulo Projeto ativo, ID sem truncar e nome truncável", () => {
    render(<ProjectBanner project={project} />);

    expect(screen.getByText("Projeto ativo")).toBeInTheDocument();
    expect(screen.getByText("PRJ-2026-0414")).not.toHaveClass("truncate");

    const name = screen.getByText(LONG_NAME);
    expect(name).toHaveClass("truncate");
    expect(name).toHaveAttribute("title", LONG_NAME);
  });

  test("sem onChangeProject não exibe botão Trocar", () => {
    render(<ProjectBanner project={project} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("com onChangeProject exibe botão acessível Trocar projeto", async () => {
    const onChangeProject = jest.fn();
    render(
      <ProjectBanner project={project} onChangeProject={onChangeProject} />,
    );

    const button = screen.getByRole("button", { name: "Trocar projeto" });

    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("title", "Trocar projeto");
    expect(button).toHaveTextContent("Trocar");

    await userEvent.click(button);

    expect(onChangeProject).toHaveBeenCalledTimes(1);
  });

  test("sem projeto ativo não renderiza", () => {
    const { container } = render(<ProjectBanner project={null} />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe("ProjectCounters (itens do projeto)", () => {
  test("exibe Em Trânsito, Concluído e Total", () => {
    render(
      <ProjectCounters counters={{ inTransit: 1, completed: 2, total: 3 }} />,
    );

    expect(screen.getByText("Em Trânsito").closest("li")).toHaveTextContent(
      /\b0*1\b/,
    );
    expect(screen.getByText("Concluído").closest("li")).toHaveTextContent(
      /\b0*2\b/,
    );
    expect(screen.getByText("Total").closest("li")).toHaveTextContent(
      /\b0*3\b/,
    );
  });

  test("sem contadores mostra zeros", () => {
    render(<ProjectCounters />);

    expect(screen.getByText("Total").closest("li")).toHaveTextContent(/\b0+\b/);
  });
});
