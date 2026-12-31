import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { logout } from "@/lib/auth";
import { resetDemoData } from "@/lib/store";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  resetDemoData();
  logout();
});
