import { expect, it, jest } from "@jest/globals";
import * as Clipboard from "expo-clipboard";
import { fireEvent, render } from "@testing-library/react-native";
import Ajustes from "../app/ajustes";

jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn(async () => undefined) }));
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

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

it("muestra el token y lo copia al portapapeles", async () => {
  const screen = await render(<Ajustes />);

  expect(await screen.findByText("device-token")).toBeTruthy();
  expect(screen.getByText("Concedido")).toBeTruthy();
  fireEvent.press(screen.getByText("Copiar token"));
  expect(Clipboard.setStringAsync).toHaveBeenCalledWith("device-token");
});
