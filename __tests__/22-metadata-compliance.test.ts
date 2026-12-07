import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(__dirname, "..");

describe("Metadata_Repo compliance checks", () => {
  it("has NO LICENSE file, meaningful README.md (>= 200 chars), CI workflow, and >= 20 test files", () => {
    expect(fs.existsSync(path.join(ROOT, "LICENSE"))).toBe(false);
    expect(fs.existsSync(path.join(ROOT, "LICENSE.md"))).toBe(false);

    const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
    expect(readme.length).toBeGreaterThanOrEqual(200);

    expect(fs.existsSync(path.join(ROOT, ".github", "workflows", "ci.yml"))).toBe(true);

    const testFiles = fs
      .readdirSync(path.join(ROOT, "__tests__"))
      .filter((f) => f.endsWith(".test.ts"));
    expect(testFiles.length).toBeGreaterThanOrEqual(20);
  });
});
