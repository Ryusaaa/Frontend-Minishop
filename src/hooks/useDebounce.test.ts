import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDebounce } from "@/hooks/useDebounce";

describe("useDebounce", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("debounces value updates by given delay", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value, delay }: { value: string; delay: number }) => useDebounce(value, delay),
      { initialProps: { value: "awal", delay: 300 } },
    );

    expect(result.current).toBe("awal");

    rerender({ value: "ketik", delay: 300 });
    expect(result.current).toBe("awal");

    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe("awal");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe("ketik");
  });
});
