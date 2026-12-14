import { isValidProjectId } from "util/project";

describe("util/project", () => {
  describe("isValidProjectId (R6)", () => {
    it.each(["PRJ-2026-0414", "a", "A.b_c-9", "x".repeat(30)])(
      "aceita %p",
      (id) => {
        expect(isValidProjectId(id)).toBe(true);
      },
    );

    it.each([
      "",
      " ",
      "  ",
      null,
      undefined,
      123,
      "PRJ 2026",
      " PRJ-1",
      "PRJ-1 ",
      "PRJ-ção",
      "PRJ/2026",
      "PRJ?id=1",
      "PRJ#1",
      "PRJ%20",
      "x".repeat(31),
    ])("rejeita %p", (id) => {
      expect(isValidProjectId(id)).toBe(false);
    });
  });
});
