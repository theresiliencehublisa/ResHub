import { describe, expect, it } from "vitest";
import { formatKindnessError } from "../src/pages/Kindness";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const kindnessSource = readFileSync(resolve(import.meta.dirname, "../src/pages/Kindness.tsx"), "utf8");
const routerSource = readFileSync(resolve(import.meta.dirname, "./routers.ts"), "utf8");

describe("Kindness Wall error handling", () => {
  it("replaces a Vercel HTML 404 parse error with a clear service message", () => {
    expect(formatKindnessError("Unexpected token 'T', \"The page could not be found\" is not valid JSON")).toBe(
      "The Kindness Wall is temporarily unavailable. Please try again shortly.",
    );
  });

  it("keeps actionable API validation messages intact", () => {
    expect(formatKindnessError("Please leave out contact details, links, and identifying numbers.")).toBe(
      "Please leave out contact details, links, and identifying numbers.",
    );
  });

  it("allows up to 400 characters in both the form and API contract", () => {
    expect(kindnessSource).toContain("maxLength={400}");
    expect(kindnessSource).toContain("{message.length} / 400");
    expect(routerSource).toContain("message: z.string().trim().min(3).max(400)");
  });
});
