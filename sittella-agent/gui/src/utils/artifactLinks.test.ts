import { describe, expect, it } from "vitest";
import { parseArtifactLink } from "./artifactLinks";

describe("parseArtifactLink", () => {
  it.each([
    ["sittella://artifact/chat-1/report.html", "chat-1", "report.html"],
    ["sittella://artifact/c_2/reports/q3.html", "c_2", "reports/q3.html"],
    ["sittella://artifact/c/My%20Report.md", "c", "My Report.md"],
    [
      "sittella://artifact/c/%D0%BE%D1%82%D1%87%D0%B5%D1%82.csv",
      "c",
      "отчет.csv",
    ],
    ["sittella://artifact/c/.hidden", "c", ".hidden"],
    ["sittella://artifact/c/a..b", "c", "a..b"],
    [`sittella://artifact/${"a".repeat(128)}/x`, "a".repeat(128), "x"],
    [`sittella://artifact/c/${"x".repeat(1024)}`, "c", "x".repeat(1024)],
  ])("accepts %s", (href, chatId, relPath) => {
    expect(parseArtifactLink(href)).toEqual({ chatId, relPath });
  });

  it.each([
    [""],
    ["https://example.com/a.html"],
    ["sittella://chat/chat-1"],
    ["sittella://artifact/"],
    ["sittella://artifact/chat-1"],
    ["sittella://artifact/chat-1/"],
    ["sittella://artifact//a.txt"],
    ["sittella://artifact/chat.1/a.txt"],
    [`sittella://artifact/${"a".repeat(129)}/x`],
    ["sittella://artifact/c//a.txt"],
    ["sittella://artifact/c/a/"],
    ["sittella://artifact/c/./a.txt"],
    ["sittella://artifact/c/../a.txt"],
    ["sittella://artifact/c/%2E%2E/a.txt"],
    ["sittella://artifact/c/a%2Fb.txt"],
    ["sittella://artifact/c/a%5Cb.txt"],
    ["sittella://artifact/c/a\\b.txt"],
    ["sittella://artifact/c/a%00.txt"],
    ["sittella://artifact/c/a%0A.txt"],
    ["sittella://artifact/c/a%7F.txt"],
    ["sittella://artifact/c/%E0%A4%A"],
    ["sittella://artifact/c/a.txt?x=1"],
    ["sittella://artifact/c/a.txt#frag"],
    ["SITTELLA://artifact/c/a.txt"],
    [`sittella://artifact/c/${"x".repeat(1025)}`],
    [`sittella://artifact/c/${"x".repeat(600)}/${"y".repeat(424)}`],
  ])("rejects %s", (href) => {
    expect(parseArtifactLink(href)).toBeNull();
  });

  it("rejects missing hrefs", () => {
    expect(parseArtifactLink(undefined)).toBeNull();
    expect(parseArtifactLink(null)).toBeNull();
  });
});
