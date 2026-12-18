import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Notifications from "expo-notifications";
import { registrar } from "../src/notificaciones";

export default function Ajustes() {
  const [concedido, setConcedido] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const cargar = async () => {
      try {
        const initialPermission = await Notifications.getPermissionsAsync();
        if (mounted) setConcedido(initialPermission.granted);
        const deviceToken = await registrar();
        const permission = await Notifications.getPermissionsAsync();
        if (mounted) {
          setConcedido(permission.granted);
          setToken(deviceToken);
        }
      } catch {
        if (mounted) setToken(null);
      }
    };
    void cargar();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ajustes</Text>
      <Text style={styles.label}>Permiso de notificaciones</Text>
      <Text style={styles.value}>{concedido ? "Concedido" : "No concedido"}</Text>
      {token ? (
        <>
          <Text selectable style={styles.token}>{token}</Text>
          <Pressable
            style={styles.button}
            onPress={() => void Clipboard.setStringAsync(token)}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Copiar token</Text>
          </Pressable>
        </>
      ) : (
        <Text style={styles.value}>Sin token. Revisa el permiso de notificaciones.</Text>
      )}
      <Text style={styles.help}>Copia este token en las Propiedades del script como FCM_DEVICE_TOKEN.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 24, gap: 12 },
  title: { color: "#0f172a", fontSize: 24, fontWeight: "700", marginBottom: 12 },
  label: { color: "#64748b", fontSize: 14 },
  value: { color: "#111827", fontSize: 16 },
  token: { color: "#111827", fontSize: 14, paddingVertical: 8 },
  button: { alignSelf: "flex-start", backgroundColor: "#0a66c2", borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14 },
  buttonText: { color: "#ffffff", fontWeight: "600" },
  help: { color: "#64748b", marginTop: 12, fontSize: 14 },
});
