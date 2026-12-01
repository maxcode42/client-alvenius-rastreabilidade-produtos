export const mockedUseAuth = jest.fn();

jest.mock("auth/auth-context", () => ({
  useAuth: mockedUseAuth,
}));

export const mockedUseQRCode = jest.fn();

jest.mock("hooks/qr-code-context", () => ({
  useQRCode: mockedUseQRCode,
}));

export const mockQRCodeBase = (overrides = {}) => {
  return mockedUseQRCode.mockReturnValue({
    setQrCodeReadingType: jest.fn(),
    setScannerLocked: jest.fn(),
    setCurrentSpool: jest.fn(),
    setOpenQRCode: jest.fn(),
    setResult: jest.fn(),
    setCheckCodeExists: jest.fn(),
    setCurrentProcess: jest.fn(),
    setOnClose: jest.fn(),
    setAction: jest.fn(),

    openQRCodeBase: false,
    openQRCode: false,

    ...overrides,
  });
};

export const mockedUseAlert = jest.fn();

jest.mock("hooks/alert-context", () => ({
  useAlert: mockedUseAlert,
}));

export const mockAlertBase = (overrides = {}) => {
  return mockedUseAlert.mockReturnValue({
    isOpen: false,
    setIsOpen: jest.fn(),
    title: "",
    setTitle: jest.fn(),
    message: null,
    setMessage: jest.fn(),
    type: "info",
    setType: jest.fn(),
    action: jest.fn(),
    setAction: jest.fn(),
    actionClose: jest.fn(),
    setActionClose: jest.fn(),
    content: null,
    setContent: jest.fn(),
    showAlert: jest.fn(),
    closeAlert: jest.fn(),

    ...overrides,
  });
};

export const startMock = jest.fn().mockResolvedValue(undefined);

jest.mock("html5-qrcode", () => ({
  Html5Qrcode: jest.fn().mockImplementation(() => ({
    start: startMock,
    stop: jest.fn(),
    clear: jest.fn(),
  })),
}));
