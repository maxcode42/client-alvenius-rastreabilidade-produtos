import "@testing-library/jest-dom";

import { webcrypto } from "crypto";
import { TextDecoder, TextEncoder } from "util";

/* Load environment variables from next.config.js for Jest workers */
const nextConfig = require("./next.config");
Object.assign(process.env, nextConfig.env || {});

Object.assign(globalThis, {
  TextEncoder,
  TextDecoder,
});

if (!globalThis.crypto) {
  Object.defineProperty(globalThis, "crypto", {
    value: webcrypto,
    configurable: true,
  });
}

/* Router mocks globais*/
jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
  useSearchParams: jest.fn(),
}));

/* Camera API (global) */
if (typeof global.navigator !== "undefined" && !global.navigator.mediaDevices) {
  Object.defineProperty(global.navigator, "mediaDevices", {
    value: {
      getUserMedia: jest.fn().mockResolvedValue({
        getTracks: () => [{ stop: jest.fn() }],
      }),
    },
    configurable: true,
  });
}

expect.extend({});
