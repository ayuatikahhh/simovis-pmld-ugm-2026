import { createStore, resetDemoData } from "./store";

describe("createStore", () => {
  it("mengembalikan seed bila belum ada data tersimpan", () => {
    const s = createStore("t1", [1, 2]);
    expect(s.get()).toEqual([1, 2]);
  });

  it("menyimpan perubahan ke localStorage dan mengembalikan referensi stabil", () => {
    const s = createStore<number[]>("t2", []);
    s.set((prev) => [...prev, 7]);
    expect(s.get()).toEqual([7]);
    expect(s.get()).toBe(s.get());
    expect(window.localStorage.getItem("simovis_data_v1_t2")).toBe("[7]");
  });

  it("bertahan seperti saat reload (membaca ulang dari localStorage)", () => {
    window.localStorage.setItem("simovis_data_v1_t3", JSON.stringify(["a"]));
    const s = createStore<string[]>("t3", []);
    expect(s.get()).toEqual(["a"]);
  });

  it("jatuh ke seed bila data rusak", () => {
    window.localStorage.setItem("simovis_data_v1_t4", "{bukan json");
    const s = createStore("t4", ["seed"]);
    expect(s.get()).toEqual(["seed"]);
  });

  it("resetDemoData mengembalikan semua store ke seed", () => {
    const s = createStore<number[]>("t5", [1]);
    s.set([9]);
    resetDemoData();
    expect(s.get()).toEqual([1]);
  });
});
