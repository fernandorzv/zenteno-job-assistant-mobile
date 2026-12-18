import { describe, expect, it } from "@jest/globals";
import { render } from "@testing-library/react-native";
import Index from "../app/index";

describe("Acciones", () => {
  it("muestra el estado vacío", async () => {
    const screen = await render(<Index />);
    expect(screen.getByText("Sin acciones pendientes.")).toBeTruthy();
  });
});
