import { render, screen, within } from "@testing-library/react";

import ProcessTransferListLayout from "components/container/process-transfer/shared/list-layout";
import ProcessTransferCreateLayout from "components/container/process-transfer/shared/create-layout";
import CardItemTransfer from "components/ui/card/card-item-transfer";

jest.mock("components/layout-page", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));
jest.mock("components/ui/process-action-bar", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("hooks/qr-code-context", () => ({ useQRCode: () => ({}) }));
jest.mock("hooks/alert-context", () => ({ useAlert: () => ({}) }));

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora Norte" };

const STATUS = [
  { text: "Aguardando NF", acronym: "NF" },
  { text: "Coleta", acronym: "CO" },
  { text: "Transporte", acronym: "TR" },
  { text: "Recebido", acronym: "RE" },
  { text: "Finalizado", acronym: "FI" },
];

const ITEM = {
  code: "T000001",
  codes: ["SP1"],
  status: ["NF"],
  dateStart: "20260812",
  timeStart: "08:00",
  dateEnd: "",
  timeEnd: "",
  supplier: {},
  project: PROJECT_A,
};

function listProps(overrides = {}) {
  return {
    title: "Transferência",
    info: "info",
    subTitle: "Caldeiraria",
    createHref: "/transfer/process/boilermaking/create",
    searchText: "",
    setSearchText: jest.fn(),
    loading: false,
    itens: [ITEM],
    itensFiltered: [ITEM],
    status: STATUS,
    types: "process",
    project: PROJECT_A,
    counters: { inTransit: 3, completed: 2, total: 5 },
    ...overrides,
  };
}

describe("PRJ-19 | Lista de transferência por projeto", () => {
  test("mostra a faixa Projeto ativo sem Trocar projeto", () => {
    render(<ProcessTransferListLayout {...listProps()} />);

    expect(screen.getByText("Projeto ativo")).toBeInTheDocument();
    expect(screen.getAllByText(PROJECT_A.id).length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("button", { name: /Trocar/i }),
    ).not.toBeInTheDocument();
  });

  test("mostra os contadores Em Trânsito, Concluído e Total", () => {
    render(<ProcessTransferListLayout {...listProps()} />);

    const inTransit = screen.getByText("Em Trânsito").closest("li");
    const completed = screen.getByText("Concluído").closest("li");
    const total = screen.getByText("Total").closest("li");

    expect(within(inTransit).getByText("000003")).toBeInTheDocument();
    expect(within(completed).getByText("000002")).toBeInTheDocument();
    expect(within(total).getByText("000005")).toBeInTheDocument();
  });

  test("lista vazia do projeto mostra o empty state do projeto", () => {
    render(
      <ProcessTransferListLayout
        {...listProps({
          itens: [],
          itensFiltered: [],
          counters: { inTransit: 0, completed: 0, total: 0 },
        })}
      />,
    );

    expect(screen.getByText(/nenhum.*neste projeto/i)).toBeInTheDocument();
  });

  test("o card do item mostra a tag do projeto", () => {
    render(<CardItemTransfer item={ITEM} index={0} status={STATUS} />);

    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();
  });

  test("item sem projeto não mostra tag", () => {
    render(
      <CardItemTransfer
        item={{ ...ITEM, project: null }}
        index={0}
        status={STATUS}
      />,
    );

    expect(screen.queryByText(PROJECT_A.id)).not.toBeInTheDocument();
  });
});

describe("PRJ-19 | Criação de transferência por projeto", () => {
  test("mostra a faixa Projeto ativo sem Trocar projeto", () => {
    render(
      <ProcessTransferCreateLayout
        subTitle="Caldeiraria"
        title="Transferência"
        info="info"
        data={{}}
        tableItems={[]}
        project={PROJECT_A}
      />,
    );

    expect(screen.getByText("Projeto ativo")).toBeInTheDocument();
    expect(screen.getByText(PROJECT_A.id)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Trocar/i }),
    ).not.toBeInTheDocument();
  });

  test("sem project não mostra a faixa", () => {
    render(
      <ProcessTransferCreateLayout
        subTitle="Caldeiraria"
        title="Transferência"
        info="info"
        data={{}}
        tableItems={[]}
      />,
    );

    expect(screen.queryByText("Projeto ativo")).not.toBeInTheDocument();
  });
});
