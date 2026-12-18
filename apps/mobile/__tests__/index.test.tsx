import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import Index from "../app/index";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn() }) }));

jest.mock("expo-notifications", () => ({
  AndroidImportance: { MAX: 5 },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  getPermissionsAsync: jest.fn(async () => ({ granted: true, status: "granted" })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true, status: "granted" })),
  getDevicePushTokenAsync: jest.fn(async () => ({ data: "device-token" })),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  getLastNotificationResponse: jest.fn(() => null),
}));

const tarjeta = {
  id: "mensaje:1",
  tipo: "ENTREVISTA",
  motivo: "mensaje_nuevo",
  remitente: "Ana Pérez",
  empresa: "Empresa",
  asunto: "Entrevista técnica",
  pasos: ["Confirmar horario"],
  enlace: "https://mail.google.com/mail/u/0/#inbox/1",
  fecha: "2026-12-18T12:00:00.000Z",
  estado: "nueva",
};

describe("pantalla Acciones", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("muestra una tarjeta guardada y Atendida la quita", async () => {
    await AsyncStorage.setItem("zja.acciones", JSON.stringify([tarjeta]));
    const screen = await render(<Index />);

    expect(await screen.findByText(/ENTREVISTA · Ana Pérez/)).toBeTruthy();
    expect(screen.getByText("Empresa")).toBeTruthy();
    expect(screen.getByText("Entrevista técnica")).toBeTruthy();
    expect(screen.getByText("1. Confirmar horario")).toBeTruthy();
    fireEvent.press(screen.getByText("Atendida"));

    await waitFor(() => expect(screen.queryByText(/ENTREVISTA · Ana Pérez/)).toBeNull());
  });

  it("muestra el mensaje cuando no hay acciones", async () => {
    const screen = await render(<Index />);
    expect(await screen.findByText("Sin acciones pendientes.")).toBeTruthy();
  });
});
