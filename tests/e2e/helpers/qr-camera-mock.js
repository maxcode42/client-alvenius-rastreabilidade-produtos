/**
 * Mock de câmera para testes E2E com Playwright.
 *
 * Intercepta `navigator.mediaDevices.getUserMedia` via `page.addInitScript`
 * retornando um `MediaStream` gerado a partir de `<canvas>.captureStream(15)`.
 *
 * Inclui um encoder QR Code ISO/IEC 18004 puro em JavaScript (Byte mode,
 * ECC Level L, Versões 1 a 10, até 271 bytes) para desenhar QRCodes reais
 * no canvas sem qualquer dependência externa adicional em `package.json`.
 */

function cameraInitScript({ initialPayload = null, initialError = null } = {}) {
  // --- Encoder QR Code puro (ISO/IEC 18004, Byte mode, ECC Level L, V1..V10) ---
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Tabela ECC Level L para Versões 1..10:
  // [version, maxByteCapacity, totalDataCodewords, [[numBlocks, dataPerBlock, ecPerBlock], ...]]
  const VERSION_TABLE = [
    null,
    [1, 17, 19, [[1, 19, 7]]],
    [2, 32, 34, [[1, 34, 10]]],
    [3, 53, 55, [[1, 55, 15]]],
    [4, 78, 80, [[1, 80, 20]]],
    [5, 106, 108, [[1, 108, 26]]],
    [6, 134, 136, [[2, 68, 18]]],
    [7, 154, 156, [[2, 78, 20]]],
    [8, 192, 194, [[2, 97, 24]]],
    [9, 230, 232, [[2, 116, 30]]],
    [
      10,
      271,
      274,
      [
        [2, 68, 18],
        [2, 69, 18],
      ],
    ],
  ];

  const ALIGNMENT_POSITIONS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
  ];

  function encodeQRMatrix(text) {
    const bytes = new TextEncoder().encode(text);
    let versionInfo = null;
    for (let v = 1; v < VERSION_TABLE.length; v++) {
      if (bytes.length <= VERSION_TABLE[v][1]) {
        versionInfo = VERSION_TABLE[v];
        break;
      }
    }
    if (!versionInfo) {
      throw new Error(
        `Payload QRCode muito grande (${bytes.length} bytes). Máximo suportado: 271 bytes.`,
      );
    }

    const [version, , totalDataCodewords, blockGroups] = versionInfo;
    const size = version * 4 + 17;

    // 1. Montar stream de bits (Byte mode: 0100 + 8-bit length + bytes + terminator + padding)
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >> i) & 1);
      }
    };

    pushBits(0b0100, 4);
    pushBits(bytes.length, version >= 10 ? 16 : 8);
    for (const b of bytes) {
      pushBits(b, 8);
    }

    const totalDataBits = totalDataCodewords * 8;
    const terminatorLen = Math.min(4, totalDataBits - bits.length);
    pushBits(0, terminatorLen);
    while (bits.length % 8 !== 0) bits.push(0);

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (bits.length < totalDataBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    const dataCodewords = new Uint8Array(totalDataCodewords);
    for (let i = 0; i < totalDataCodewords; i++) {
      let val = 0;
      for (let b = 0; b < 8; b++) {
        val = (val << 1) | bits[i * 8 + b];
      }
      dataCodewords[i] = val;
    }

    // 2. Dividir em blocos e calcular ECC + interleaving
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [count, dataLen, ecLen] of blockGroups) {
      for (let b = 0; b < count; b++) {
        const block = dataCodewords.slice(offset, offset + dataLen);
        offset += dataLen;
        dataBlocks.push(block);
        ecBlocks.push(rsComputeRemainder(block, ecLen));
      }
    }

    const interleaved = [];
    const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const block of dataBlocks) {
        if (i < block.length) interleaved.push(block[i]);
      }
    }
    const maxEcLen = Math.max(...ecBlocks.map((b) => b.length));
    for (let i = 0; i < maxEcLen; i++) {
      for (const block of ecBlocks) {
        if (i < block.length) interleaved.push(block[i]);
      }
    }

    const codeBits = [];
    for (const byte of interleaved) {
      for (let i = 7; i >= 0; i--) {
        codeBits.push((byte >> i) & 1);
      }
    }

    // 3. Construir matriz e padrões funcionais
    const createMatrix = () =>
      Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunction = Array.from({ length: size }, () =>
      new Uint8Array(size).fill(0),
    );
    const base = createMatrix();

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        base[r][c] = val;
        isFunction[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r, c, inBox && (isBorder || isCenter) ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const alignCoords = ALIGNMENT_POSITIONS[version];
    for (const r of alignCoords) {
      for (const c of alignCoords) {
        if (isFunction[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const isEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
            const isCenter = dr === 0 && dc === 0;
            setFunc(r + dr, c + dc, isEdge || isCenter ? 1 : 0);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const bit = i % 2 === 0 ? 1 : 0;
      if (!isFunction[6][i]) setFunc(6, i, bit);
      if (!isFunction[i][6]) setFunc(i, 6, bit);
    }

    // Dark module
    setFunc(size - 8, 8, 1);

    // Reserve format info areas
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        isFunction[8][i] = 1;
        isFunction[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      isFunction[8][size - 1 - i] = 1;
      isFunction[size - 1 - i][8] = 1;
    }

    // Version info (V7+)
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) {
        rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      }
      const vBits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    // 4. Preencher dados em zig-zag
    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const row = upward ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunction[row][c]) {
            const bit = bitIdx < codeBits.length ? codeBits[bitIdx++] : 0;
            base[row][c] = bit;
          }
        }
      }
      upward = !upward;
    }

    // 5. Aplicar máscaras e escolher a de menor penalidade
    const maskCondition = (mask, r, c) => {
      switch (mask) {
        case 0:
          return (r + c) % 2 === 0;
        case 1:
          return r % 2 === 0;
        case 2:
          return c % 3 === 0;
        case 3:
          return (r + c) % 3 === 0;
        case 4:
          return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5:
          return ((r * c) % 2) + ((r * c) % 3) === 0;
        case 6:
          return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
        case 7:
          return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
        default:
          return false;
      }
    };

    const drawFormatInfo = (mat, mask) => {
      const data = (0b01 << 3) | mask; // ECC Level L = 01
      let rem = data;
      for (let i = 0; i < 10; i++) {
        rem = (rem << 1) ^ ((rem >> 9) * 0x537);
      }
      const bits15 = ((data << 10) | rem) ^ 0x5412;
      for (let i = 0; i < 15; i++) {
        const bit = (bits15 >> i) & 1;

        // Horizontal (linha 8)
        if (i < 8) mat[8][size - 1 - i] = bit;
        else if (i === 8) mat[8][7] = bit;
        else mat[8][14 - i] = bit;

        // Vertical (coluna 8)
        if (i < 6) mat[i][8] = bit;
        else if (i === 6) mat[7][8] = bit;
        else if (i === 7) mat[8][8] = bit;
        else mat[size - 15 + i][8] = bit;
      }
    };

    const penaltyScore = (mat) => {
      let score = 0;
      for (let r = 0; r < size; r++) {
        let runColor = mat[r][0];
        let runLen = 1;
        for (let c = 1; c < size; c++) {
          if (mat[r][c] === runColor) {
            runLen++;
            if (runLen === 5) score += 3;
            else if (runLen > 5) score += 1;
          } else {
            runColor = mat[r][c];
            runLen = 1;
          }
        }
      }
      for (let c = 0; c < size; c++) {
        let runColor = mat[0][c];
        let runLen = 1;
        for (let r = 1; r < size; r++) {
          if (mat[r][c] === runColor) {
            runLen++;
            if (runLen === 5) score += 3;
            else if (runLen > 5) score += 1;
          } else {
            runColor = mat[r][c];
            runLen = 1;
          }
        }
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = mat[r][c];
          if (
            v === mat[r][c + 1] &&
            v === mat[r + 1][c] &&
            v === mat[r + 1][c + 1]
          ) {
            score += 3;
          }
        }
      }
      return score;
    };

    let bestMatrix = null;
    let bestScore = Infinity;

    for (let mask = 1; mask < 8; mask++) {
      const candidate = base.map((row, r) =>
        row.map((val, c) =>
          isFunction[r][c] ? val : val ^ (maskCondition(mask, r, c) ? 1 : 0),
        ),
      );
      drawFormatInfo(candidate, mask);
      const score = penaltyScore(candidate);
      if (score < bestScore) {
        bestScore = score;
        bestMatrix = candidate;
      }
    }

    return bestMatrix;
  }

  // --- Estado e Canvas da Câmera Simulada ---
  const CANVAS_SIZE = 480;
  let currentPayload = initialPayload;
  let currentMatrix = initialPayload ? encodeQRMatrix(initialPayload) : null;
  window.__e2eCameraError = initialError;

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext("2d");

  function renderCanvas() {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    if (!currentMatrix) return;

    const modules = currentMatrix.length;
    const quietZone = 4;
    const totalModules = modules + quietZone * 2;
    const moduleSize = Math.floor(CANVAS_SIZE / totalModules);
    const offset = Math.floor((CANVAS_SIZE - modules * moduleSize) / 2);

    ctx.fillStyle = "#000000";
    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        if (currentMatrix[r][c] === 1) {
          ctx.fillRect(
            offset + c * moduleSize,
            offset + r * moduleSize,
            moduleSize,
            moduleSize,
          );
        }
      }
    }
  }

  renderCanvas();
  setInterval(renderCanvas, 100);

  window.__e2eSetQrPayload = (text) => {
    currentPayload = text;
    currentMatrix = text ? encodeQRMatrix(String(text)) : null;
    renderCanvas();
  };

  window.__e2eGetQrPayload = () => currentPayload;

  const mockGetUserMedia = async () => {
    if (window.__e2eCameraError) {
      const errName = String(window.__e2eCameraError);
      throw new DOMException(`Mock camera error: ${errName}`, errName);
    }
    renderCanvas();
    return canvas.captureStream(15);
  };

  const mockEnumerateDevices = async () => {
    if (window.__e2eCameraError) {
      return [];
    }
    return [
      {
        deviceId: "e2e-fake-camera",
        groupId: "e2e-group",
        kind: "videoinput",
        label: "E2E Virtual QR Camera",
        toJSON() {
          return this;
        },
      },
    ];
  };

  const mediaDevices = navigator.mediaDevices || {};
  Object.defineProperty(mediaDevices, "getUserMedia", {
    configurable: true,
    writable: true,
    value: mockGetUserMedia,
  });
  Object.defineProperty(mediaDevices, "enumerateDevices", {
    configurable: true,
    writable: true,
    value: mockEnumerateDevices,
  });

  if (!navigator.mediaDevices) {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: mediaDevices,
    });
  }
}

async function installQrCameraMock(page, options = {}) {
  await page.addInitScript(cameraInitScript, {
    initialPayload: options.initialPayload ?? null,
    initialError: options.cameraError ?? null,
  });
}

async function setQrPayload(page, payload) {
  await page.evaluate((value) => {
    window.__e2eSetQrPayload(value);
  }, payload);
}

async function setCameraError(page, errorName) {
  await page.evaluate((err) => {
    window.__e2eCameraError = err;
  }, errorName);
}

async function mockAuthenticatedUser(
  page,
  user = { id: 1, username: "e2e-operator" },
  project = { id: "E2E-PRJ", name: "Projeto E2E" },
) {
  // Rotas de processo exigem projeto ativo (sessionStorage); animações reduzidas
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (project) {
    await page.addInitScript((value) => {
      window.sessionStorage.setItem(
        "rastreabilidade:active-project",
        JSON.stringify(value),
      );
    }, project);
  }
  await page.route("**/api/v1/user", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(user),
    });
  });
}

/**
 * Garante o leitor aberto: algumas páginas o abrem ao entrar,
 * outras exigem clicar em "Ler QRCode".
 */
async function openQrReader(page) {
  const { expect } = require("playwright/test");
  const reader = page.getByTestId("qr-reader");
  const video = reader.locator("video");

  const alreadyStreaming = await video
    .waitFor({ state: "visible", timeout: 1000 })
    .then(() => true)
    .catch(() => false);

  if (!alreadyStreaming) {
    const trigger = page.getByRole("button", { name: /ler qrcode/i });
    await expect(trigger).toBeVisible();
    if (await trigger.isEnabled()) {
      await trigger.click();
    }
  }

  await expect(reader).toBeVisible();
}

module.exports = {
  openQrReader,
  installQrCameraMock,
  setQrPayload,
  setCameraError,
  mockAuthenticatedUser,
};
