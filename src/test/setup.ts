import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { navigationState, resetNavigationMock } from "@/test/navigation";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: navigationState.replace }),
  usePathname: () => navigationState.pathname,
  useSearchParams: () => navigationState.searchParams,
}));

afterEach(() => {
  cleanup();
  resetNavigationMock();
});
