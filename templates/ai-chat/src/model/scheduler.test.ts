import { afterEach, describe, expect, it, vi } from "vitest";
import { streamText } from "./scheduler";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("streamText", () => {
  it("delivers grapheme chunks and completes at the end", () => {
    vi.useFakeTimers();
    const chunks: string[] = [];
    const done = vi.fn();
    streamText("你a🙂bcd", (chunk) => chunks.push(chunk), done, { chunkSize: 2, intervalMs: 10 });

    vi.advanceTimersByTime(10);
    expect(chunks).toEqual(["你a"]);
    vi.advanceTimersByTime(10);
    expect(chunks).toEqual(["你a", "🙂b"]);
    vi.advanceTimersByTime(10);
    expect(chunks.join("")).toBe("你a🙂bcd");
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("stops delivering chunks without calling onDone after cancel", () => {
    vi.useFakeTimers();
    const chunks: string[] = [];
    const done = vi.fn();
    const handle = streamText("abcdef", (chunk) => chunks.push(chunk), done, {
      chunkSize: 2,
      intervalMs: 10,
    });
    vi.advanceTimersByTime(10);
    handle.cancel();
    vi.advanceTimersByTime(100);
    expect(chunks).toEqual(["ab"]);
    expect(done).not.toHaveBeenCalled();
  });

  it("delivers the whole text asynchronously under reduced motion", () => {
    vi.useFakeTimers();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
    const chunks: string[] = [];
    const done = vi.fn();
    streamText("full answer", (chunk) => chunks.push(chunk), done);
    expect(chunks).toEqual([]);
    vi.advanceTimersByTime(0);
    expect(chunks).toEqual(["full answer"]);
    expect(done).toHaveBeenCalledTimes(1);
  });
});
