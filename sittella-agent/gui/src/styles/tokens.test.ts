import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const tokensCss = readFileSync(
  join(process.cwd(), "src/styles/tokens.css"),
  "utf8",
);

const tokenValue = (name: string) => {
  const match = tokensCss.match(new RegExp(`${name}:\\s*(\\d+);`));
  return match ? Number(match[1]) : Number.NaN;
};

describe("design tokens", () => {
  it("elevates only modal-owned transient overlays above modal content", () => {
    expect(tokenValue("--st-z-popover")).toBeLessThan(
      tokenValue("--st-z-modal"),
    );
    expect(tokenValue("--st-z-popover-modal")).toBeGreaterThan(
      tokenValue("--st-z-modal"),
    );
    expect(tokenValue("--st-z-tooltip-modal")).toBeGreaterThan(
      tokenValue("--st-z-popover-modal"),
    );
  });

  it("keeps the dark focus-ring token defined", () => {
    expect(tokensCss).toContain("--st-focus-ring: rgba(127, 147, 216, 0.55);");
  });
});
