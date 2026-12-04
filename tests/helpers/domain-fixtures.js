import { v4 as uuidv4 } from "uuid";

/* Projetos padrão usados nos testes unitários (PRJ-xx) */
export const PROJECT_A = { id: "PRJ-2026-0414", name: "Adutora Norte" };
export const PROJECT_B = { id: "PRJ-2026-0427", name: "Estação Sul" };

/* Sessão válida simulada: { id, token, token_protheus } */
export function buildSession(overrides = {}) {
  return {
    id: uuidv4(),
    token: uuidv4(),
    token_protheus: uuidv4(),
    ...overrides,
  };
}

/* Transferência crua no formato Protheus; projectId falsy omite PROJETO */
export function buildRawTransfer(code, projectId, sigla = "SC") {
  return {
    CODIGO: code,
    SIGLA: sigla,
    SPOOLS: ["SP1"],
    DTFIM: "",
    ...(projectId ? { PROJETO: { id: projectId, nome: "Nome" } } : {}),
  };
}

/* Valor de useQRCode() com todos os setters como jest.fn() */
export function buildQRCodeContextMock(overrides = {}) {
  return {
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
    setItens: jest.fn(),
    setData: jest.fn(),
    currentSpool: null,
    openQRCode: false,
    spool: null,
    itens: [],
    ...overrides,
  };
}

/* Valor de useAlert() com funções jest.fn() */
export function buildAlertContextMock(overrides = {}) {
  return {
    showAlert: jest.fn(),
    setMessage: jest.fn(),
    setIsOpen: jest.fn(),
    ...overrides,
  };
}
