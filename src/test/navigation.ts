import { vi } from "vitest";

export const navigationState = {
  replace: vi.fn<(href: string, options?: { scroll?: boolean }) => void>(),
  pathname: "/",
  searchParams: new URLSearchParams(),
};

export function resetNavigationMock(pathname = "/", search = "") {
  navigationState.replace.mockReset();
  navigationState.pathname = pathname;
  navigationState.searchParams = new URLSearchParams(search);
}
