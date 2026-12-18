import * as Notifications from "expo-notifications";
import { parseAccion, type Accion } from "./acciones";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registrar(): Promise<string | null> {
  await Notifications.setNotificationChannelAsync("acciones", {
    name: "Acciones",
    importance: Notifications.AndroidImportance.MAX,
  });

  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted) return null;

  const token = await Notifications.getDevicePushTokenAsync();
  return token.data;
}

export function escucharAcciones(onAccion: (accion: Accion) => void): () => void {
  const procesar = (data: unknown) => {
    const accion = parseAccion(data);
    if (accion) onAccion(accion);
  };

  const recibido = Notifications.addNotificationReceivedListener((notification) => {
    procesar(notification.request.content.data);
  });
  const respuesta = Notifications.addNotificationResponseReceivedListener((response) => {
    procesar(response.notification.request.content.data);
  });

  const lastResponse = Notifications.getLastNotificationResponse();
  if (lastResponse) {
    procesar(lastResponse.notification.request.content.data);
  }

  return () => {
    recibido.remove();
    respuesta.remove();
  };
}
