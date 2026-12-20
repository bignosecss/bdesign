import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("keeps a typography utility alongside a text color utility", () => {
    expect(cn("text-display-lg", "text-content-secondary")).toBe(
      "text-display-lg text-content-secondary",
    );
    expect(cn("text-headline-lg text-content-primary", "text-content-secondary")).toBe(
      "text-headline-lg text-content-secondary",
    );
    expect(cn("text-body-md", "text-accent-text")).toBe("text-body-md text-accent-text");
  });

  it("still resolves conflicts inside each group", () => {
    expect(cn("text-headline-lg", "text-headline-sm")).toBe("text-headline-sm");
    expect(cn("text-content-primary", "text-content-secondary")).toBe("text-content-secondary");
  });
});
