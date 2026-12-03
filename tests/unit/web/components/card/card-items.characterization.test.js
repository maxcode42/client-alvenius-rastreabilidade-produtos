import userEvent from "@testing-library/user-event";
import { render, screen, within } from "@testing-library/react";

import CardItems from "components/ui/card/card-items";

const mockQRCode = {
  setScannerLocked: jest.fn(),
  setCurrentSpool: jest.fn(),
  setOpenQRCode: jest.fn(),
  setResult: jest.fn(),
  setSpool: jest.fn(),
};
const mockAlert = { setMessage: jest.fn(), setIsOpen: jest.fn() };

jest.mock("hooks/qr-code-context", () => ({ useQRCode: () => mockQRCode }));
jest.mock("hooks/alert-context", () => ({ useAlert: () => mockAlert }));

function buildItem(overrides = {}) {
  return {
    codigo: "SP041400049028",
    status: "Em execução",
    status_acronym: "EX",
    description: "Carretel FS+FF 14pol",
    dateStart: "20260812",
    timeStart: "08:00",
    dateEnd: "",
    timeEnd: "",
    history: [],
    ...overrides,
  };
}

describe("card-items (caracterização do comportamento atual)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([undefined, null, []])(
    "não renderiza nada com items %p",
    (items) => {
      const { container } = render(<CardItems items={items} />);

      expect(container).toBeEmptyDOMElement();
    },
  );

  test("renderiza instrução, um card por item e o conteúdo extra", () => {
    render(
      <CardItems items={[buildItem(), buildItem({ codigo: "SP041400049029" })]}>
        <li>conteúdo extra</li>
      </CardItems>,
    );

    expect(
      screen.getByText("Clique no código SPOOL para continuar"),
    ).toBeInTheDocument();
    expect(screen.getByText("conteúdo extra")).toBeInTheDocument();
    expect(
      screen.getByTitle("Ler QRCode produto código SP041400049028"),
    ).toBeInTheDocument();
    expect(
      screen.getByTitle("Ler QRCode produto código SP041400049029"),
    ).toBeInTheDocument();
  });

  test("cada card é um único botão com índice, status e descrição", () => {
    render(<CardItems items={[buildItem()]} />);

    const button = screen.getByTitle(
      "Ler QRCode produto código SP041400049028",
    );

    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
    expect(within(button).getByText("0001")).toBeInTheDocument();
    expect(within(button).getByText("Em execução")).toBeInTheDocument();
    expect(button).toHaveTextContent("Descrição: Carretel FS+FF 14pol");
    expect(button).toHaveTextContent("Início:");
    expect(button).toHaveTextContent("Finalizado:");
  });

  test("clique abre o leitor de QRCode com o spool do card", async () => {
    const item = buildItem();
    render(<CardItems items={[item]} />);

    await userEvent.click(
      screen.getByTitle("Ler QRCode produto código SP041400049028"),
    );

    expect(mockQRCode.setSpool).toHaveBeenCalledWith(null);
    expect(mockQRCode.setResult).toHaveBeenCalledWith(null);
    expect(mockQRCode.setCurrentSpool).toHaveBeenCalledWith(item);
    expect(mockQRCode.setScannerLocked).toHaveBeenCalledWith(false);
    expect(mockQRCode.setOpenQRCode).toHaveBeenCalledWith(true);
    expect(mockAlert.setIsOpen).not.toHaveBeenCalled();
  });

  test("clique em item com processo encerrado mostra alerta e não abre o leitor", async () => {
    render(
      <CardItems
        items={[buildItem({ status: "Roteiro", status_acronym: "RO" })]}
      />,
    );

    await userEvent.click(
      screen.getByTitle("Ler QRCode produto código SP041400049028"),
    );

    expect(mockAlert.setMessage).toHaveBeenCalledWith(
      "Processo produção encerrado para esse SPOOL, selecione outro card.",
    );
    expect(mockAlert.setIsOpen).toHaveBeenCalledWith(true);
    expect(mockQRCode.setOpenQRCode).not.toHaveBeenCalled();
  });

  test("sucata continua abrindo o leitor", async () => {
    render(
      <CardItems
        items={[buildItem({ status: "Sucata", status_acronym: "SU" })]}
      />,
    );

    await userEvent.click(
      screen.getByTitle("Ler QRCode produto código SP041400049028"),
    );

    expect(mockQRCode.setOpenQRCode).toHaveBeenCalledWith(true);
    expect(mockAlert.setIsOpen).not.toHaveBeenCalled();
  });

  test("histórico de sucata mostra a contagem e só lista entradas com enabled", () => {
    const history = [
      { date: "20260801", time: "", process: "CA" },
      { date: "20260805", time: "", process: "RR" },
    ];
    const { rerender } = render(
      <CardItems items={[buildItem({ history })]} enabled={false} />,
    );

    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.queryByText(/boilermaking/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/coating/i)).not.toBeInTheDocument();

    rerender(<CardItems items={[buildItem({ history })]} enabled />);

    expect(screen.getAllByText(/\|/)).toHaveLength(2);
  });
});
