import { isActive } from "./nav";

describe("isActive", () => {
  it("cocok persis dan dengan/ tanpa trailing slash", () => {
    expect(isActive("/monitoring", "/monitoring/")).toBe(true);
    expect(isActive("/monitoring/", "/monitoring/")).toBe(true);
  });
  it("cocok untuk sub-halaman", () => {
    expect(isActive("/monitoring/detail/", "/monitoring/")).toBe(true);
  });
  it("tidak cocok untuk rute lain", () => {
    expect(isActive("/lokasi/", "/monitoring/")).toBe(false);
    expect(isActive("/monitoringx/", "/monitoring/")).toBe(false);
    expect(isActive(null, "/monitoring/")).toBe(false);
  });
});
