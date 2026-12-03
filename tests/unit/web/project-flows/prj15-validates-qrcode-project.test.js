import { render } from "@testing-library/react";
import { usePathname, useRouter } from "next/navigation";

import api from "infra/provider/api-web";
import { useQRCodeScanner } from "hooks/use-qr-code-scanner";

import ValidatesQRcode from "pages/validates-qrcode";

jest.mock("auth/auth-with", () => ({
  __esModule: true,
  default: (Page) => Page,
}));
jest.mock("components/layout-page", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));
jest.mock("components/ui/qr-code", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));
jest.mock("components/ui/qr-code/qr-code-trigger-button", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("hooks/use-qr-code-scanner", () => ({
  useQRCodeScanner: jest.fn(),
}));
jest.mock("hooks/qr-code-context", () => ({
  useQRCode: () => ({
    setQrCodeReadingType: jest.fn(),
    setScannerLocked: jest.fn(),
    setCurrentSpool: jest.fn(),
    setOpenQRCode: jest.fn(),
    setResult: jest.fn(),
    setCheckCodeExists: jest.fn(),
    setCurrentProcess: jest.fn(),
    setOnClose: jest.fn(),
    setAction: jest.fn(),
  }),
}));
jest.mock("hooks/alert-context", () => ({
  useAlert: () => ({
    setIsOpen: jest.fn(),
    setMessage: jest.fn(),
    setTitle: jest.fn(),
    setType: jest.fn(),
  }),
}));
jest.mock("infra/provider/api-web", () => ({
  __esModule: true,
  default: { execute: { boilermaking: { find: jest.fn() } } },
}));

const SPOOL_QRCODE = "SP-041500345003 Carretel FS+FF 14pol";
const SPOOL_CODE = "SP041500345003";

async function extract(rawText) {
  let onExtract;

  useQRCodeScanner.mockImplementation((options) => {
    onExtract = options.onExtract;

    return {
      isOpen: false,
      isPaused: false,
      lastResult: null,
      handleScan: jest.fn(),
      handleClose: jest.fn(),
    };
  });

  render(<ValidatesQRcode />);

  return await onExtract(rawText);
}

describe("PRJ-15 | validates-qrcode mostra o projeto do spool", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    usePathname.mockReturnValue("/validates-qrcode");
    useRouter.mockReturnValue({ replace: jest.fn() });
  });

  test("spool com projeto mostra o ID e o nome do projeto", async () => {
    api.execute.boilermaking.find.mockResolvedValue({
      data: [
        {
          codigo: SPOOL_CODE,
          descricao: "Carretel",
          project: { id: "PRJ-2026-0414", name: "Adutora Norte" },
        },
      ],
    });

    const result = await extract(SPOOL_QRCODE);

    expect(result.type).toBe("success");
    expect(result.text).toContain("PRJ-2026-0414");
    expect(result.text).toContain("Adutora Norte");
  });

  test("spool sem projeto informa que está sem projeto", async () => {
    api.execute.boilermaking.find.mockResolvedValue({
      data: [{ codigo: SPOOL_CODE, descricao: "Carretel", project: null }],
    });

    const result = await extract(SPOOL_QRCODE);

    expect(result.type).toBe("success");
    expect(result.text).toMatch(/spool sem projeto/i);
  });
});
