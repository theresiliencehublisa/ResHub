import { describe, expect, it } from "vitest";
import { formatKindnessError } from "../src/pages/Kindness";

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
});
