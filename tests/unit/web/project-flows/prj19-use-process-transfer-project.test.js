import { act, renderHook, waitFor } from "@testing-library/react";

import { useProject } from "hooks/use-project";

import { useProcessTransferList } from "hooks/use-process-transfer-list";
import { useProcessTransferCreate } from "hooks/use-process-transfer-create";

const mockQRCode = {
  setQrCodeReadingType: jest.fn(),
  setCheckCodeExists: jest.fn(),
  setCurrentProcess: jest.fn(),
  setScannerLocked: jest.fn(),
  setCurrentSpool: jest.fn(),
  setOpenQRCode: jest.fn(),
  setNewStatus: jest.fn(),
  setOnClose: jest.fn(),
  setAction: jest.fn(),
  setResult: jest.fn(),
  setSpool: jest.fn(),
  currentSpool: null,
  openQRCode: false,
};
const mockAlert = { showAlert: jest.fn(), setIsOpen: jest.fn() };

jest.mock("hooks/qr-code-context", () => ({ useQRCode: () => mockQRCode }));
jest.mock("hooks/alert-context", () => ({ useAlert: () => mockAlert }));
jest.mock("hooks/use-project", () => ({
  ...jest.requireActual("hooks/use-project"),
  useProject: jest.fn(),
}));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { supplier: { read: jest.fn() } } },
}));
jest.mock("auth/auth-context", () => ({ useAuth: jest.fn() }));

const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora Norte" };
const PROJECT_B = { id: "PRJ-2026-0427", name: "Estação Sul" };

const RESPONSE = {
  status_list: [{ acronym: "NF", text: "Aguardando NF" }],
  results: [{ code: "T1", project: PROJECT_A }],
  counters: { inTransit: 1, completed: 0, total: 1 },
};

describe("PRJ-19 | use-process-transfer-list com projectId", () => {
  let fetchFn;

  beforeEach(() => {
    jest.clearAllMocks();
    fetchFn = jest.fn().mockResolvedValue(RESPONSE);
  });

  function setup() {
    return renderHook(() =>
      useProcessTransferList({
        route: "transfer",
        fetchFn,
        filterFn: () => true,
      }),
    );
  }

  test("busca a lista com o id do projeto ativo", async () => {
    useProject.mockReturnValue({ activeProject: PROJECT_A });

    setup();

    await waitFor(() => expect(fetchFn).toHaveBeenCalledWith(PROJECT_A.id));
  });

  test("expõe os contadores Em Trânsito/Concluído/Total", async () => {
    useProject.mockReturnValue({ activeProject: PROJECT_A });

    const { result } = setup();

    await waitFor(() =>
      expect(result.current.counters).toEqual({
        inTransit: 1,
        completed: 0,
        total: 1,
      }),
    );
  });

  test("sem projeto ativo não consulta a API", () => {
    useProject.mockReturnValue({ activeProject: null });

    setup();

    expect(fetchFn).not.toHaveBeenCalled();
  });

  test("ao trocar de projeto consulta novamente com o novo id", async () => {
    let active = PROJECT_A;
    useProject.mockImplementation(() => ({ activeProject: active }));

    const { rerender } = setup();

    await waitFor(() => expect(fetchFn).toHaveBeenCalledWith(PROJECT_A.id));

    active = PROJECT_B;
    rerender();

    await waitFor(() => expect(fetchFn).toHaveBeenCalledWith(PROJECT_B.id));
  });
});

describe("PRJ-19 | use-process-transfer-create com projectId", () => {
  let submitTransfer;

  beforeEach(() => {
    jest.clearAllMocks();
    submitTransfer = jest
      .fn()
      .mockResolvedValue({ status_code: 201, message: "ok" });
  });

  function setup() {
    return renderHook(() =>
      useProcessTransferCreate({
        route: "transfer",
        params: "boilermaking",
        routeAcronym: "CA",
        readingType: "spool",
        initialData: { spools: ["SP1"] },
        resetClearedData: { spools: [] },
        getSupplierAcronyms: () => null,
        submitTransfer,
      }),
    );
  }

  test("envia a transferência com o id do projeto ativo", async () => {
    useProject.mockReturnValue({ activeProject: PROJECT_A });

    const { result } = setup();

    await act(async () => {
      await result.current.handlerData({ preventDefault: jest.fn() });
    });

    expect(submitTransfer).toHaveBeenCalledWith(
      { spools: ["SP1"] },
      "CA",
      PROJECT_A.id,
    );
  });

  test("sem projeto ativo não envia e informa o usuário (R1)", async () => {
    useProject.mockReturnValue({ activeProject: null });

    const { result } = setup();

    await act(async () => {
      await result.current.handlerData({ preventDefault: jest.fn() });
    });

    expect(submitTransfer).not.toHaveBeenCalled();
    expect(mockAlert.showAlert).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringMatching(/projeto/i) }),
    );
  });

  test("não bloqueia por projeto: resposta de erro usa só o alerta existente", async () => {
    useProject.mockReturnValue({ activeProject: PROJECT_A });
    submitTransfer.mockResolvedValue({
      status_code: 400,
      message: "Item não transferível",
    });

    const { result } = setup();

    await act(async () => {
      await result.current.handlerData({ preventDefault: jest.fn() });
    });

    expect(mockAlert.showAlert).toHaveBeenCalledWith({
      title: "Informação",
      type: "info",
      message: "Item não transferível",
    });
  });
});
