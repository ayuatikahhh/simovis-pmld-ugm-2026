import { AUTH_KEY, getSession, login, logout, validateCredentials } from "./auth";

describe("validateCredentials", () => {
  it("menerima username & password apa pun yang tidak kosong", () => {
    expect(validateCredentials("a", "b")).toEqual({});
    expect(validateCredentials("123456", "apa-saja")).toEqual({});
    expect(validateCredentials("dzakiyahakimaadila", "********")).toEqual({});
  });

  it("menolak username kosong atau hanya spasi", () => {
    expect(validateCredentials("", "x").username).toBe("Username wajib diisi");
    expect(validateCredentials("   ", "x").username).toBe("Username wajib diisi");
  });

  it("menolak password kosong", () => {
    expect(validateCredentials("user", "").password).toBe("Password wajib diisi");
  });

  it("melaporkan kedua error sekaligus", () => {
    expect(validateCredentials("", "")).toEqual({
      username: "Username wajib diisi",
      password: "Password wajib diisi",
    });
  });
});

describe("sesi", () => {
  it("login menyimpan sesi dan logout menghapusnya", () => {
    expect(getSession()).toBeNull();
    login("  budi  ");
    expect(getSession()).not.toBeNull();
    expect(JSON.parse(window.localStorage.getItem(AUTH_KEY)!).username).toBe("budi");
    logout();
    expect(getSession()).toBeNull();
    expect(window.localStorage.getItem(AUTH_KEY)).toBeNull();
  });
});
