import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Tabs } from "./Tabs";

const items = [
  { value: "cctv", label: "CCTV atau Kamera" },
  { value: "upload", label: "Upload Video" },
];

function Harness() {
  const [v, setV] = useState("cctv");
  return <Tabs aria-label="Sumber" items={items} value={v} onChange={setV} />;
}

describe("Tabs", () => {
  it("menandai tab aktif", () => {
    render(<Harness />);
    expect(screen.getByRole("tab", { name: "CCTV atau Kamera" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Upload Video" })).toHaveAttribute("aria-selected", "false");
  });

  it("berpindah tab dengan klik", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("tab", { name: "Upload Video" }));
    expect(screen.getByRole("tab", { name: "Upload Video" })).toHaveAttribute("aria-selected", "true");
  });

  it("berpindah tab dengan panah keyboard", async () => {
    render(<Harness />);
    screen.getByRole("tab", { name: "CCTV atau Kamera" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Upload Video" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "CCTV atau Kamera" })).toHaveAttribute("aria-selected", "true");
  });
});
