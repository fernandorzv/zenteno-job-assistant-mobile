import { useCallback, useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import {
  guardarAccion,
  listarAcciones,
  marcarAtendida,
  type Accion,
} from "../src/acciones";
import { escucharAcciones, registrar } from "../src/notificaciones";

const EMOJIS: Record<string, string> = {
  ENTREVISTA: "📅",
  PRUEBA_TECNICA: "🧪",
  VERIFICACION: "🔑",
  OFERTA: "💰",
  DOCUMENTOS: "📄",
  MENSAJE_RECLUTADOR: "💬",
  OTRO: "📌",
};

function fechaLocal(fecha: string): string {
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("es-MX", {
    timeZone: "America/Mexico_City",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${value("day")}/${value("month")}/${value("year")} ${value("hour")}:${value("minute")}`;
}

export default function Index() {
  const router = useRouter();
  const [acciones, setAcciones] = useState<Accion[]>([]);
  const accionesNuevas = acciones.filter((accion) => accion.estado === "nueva");

  const actualizar = useCallback(async () => {
    setAcciones(await listarAcciones());
  }, []);

  useEffect(() => {
    let mounted = true;
    let queue = Promise.resolve();
    const unsubscribe = escucharAcciones((accion) => {
      queue = queue.then(async () => {
        await guardarAccion(accion);
        const latest = await listarAcciones();
        if (mounted) setAcciones(latest);
      });
    });
    queue = queue.then(async () => {
      const latest = await listarAcciones();
      if (mounted) setAcciones(latest);
    });
    void registrar();
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const atender = async (id: string) => {
    await marcarAtendida(id);
    await actualizar();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.title}>ZJA · Acciones</Text>
          <Text style={styles.count}>{accionesNuevas.length}</Text>
        </View>
        <Pressable onPress={() => router.push("/ajustes")} accessibilityRole="button">
          <Text style={styles.settingsLink}>Ajustes</Text>
        </Pressable>
      </View>
      {accionesNuevas.length === 0 ? (
        <Text style={styles.empty}>Sin acciones pendientes.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {accionesNuevas.map((accion) => (
            <View key={accion.id} style={styles.card}>
              <Text style={styles.cardTitle}>
                {accion.motivo === "mensaje_nuevo" ? "Nuevo mensaje · " : ""}
                {EMOJIS[accion.tipo] ?? EMOJIS.OTRO} {accion.tipo.replaceAll("_", " ")} · {accion.remitente}
              </Text>
              {accion.empresa ? <Text style={styles.secondary}>{accion.empresa}</Text> : null}
              <Text style={styles.secondary}>{fechaLocal(accion.fecha)}</Text>
              <Text style={styles.subject}>{accion.asunto}</Text>
              {accion.pasos.map((paso, index) => (
                <Text key={`${accion.id}-paso-${index}`} style={styles.step}>
                  {index + 1}. {paso}
                </Text>
              ))}
              <View style={styles.actions}>
                <Pressable
                  style={styles.primaryButton}
                  onPress={() => void Linking.openURL(accion.enlace)}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryText}>Abrir correo</Text>
                </Pressable>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => void atender(accion.id)}
                  accessibilityRole="button"
                >
                  <Text style={styles.secondaryButtonText}>Atendida</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 20 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  heading: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { color: "#111827", fontSize: 22, fontWeight: "700" },
  count: { color: "#0a66c2", backgroundColor: "#e5eaf2", borderRadius: 12, paddingHorizontal: 9, paddingVertical: 3, overflow: "hidden", fontWeight: "700" },
  settingsLink: { color: "#0a66c2", fontSize: 16, fontWeight: "600" },
  empty: { color: "#111827", textAlign: "center", marginTop: 48, fontSize: 16 },
  list: { gap: 12, paddingBottom: 24 },
  card: { backgroundColor: "#ffffff", borderColor: "#e5eaf2", borderWidth: 1, borderRadius: 10, padding: 16, gap: 8 },
  cardTitle: { color: "#111827", fontSize: 16, fontWeight: "700" },
  secondary: { color: "#64748b", fontSize: 14 },
  subject: { color: "#111827", fontWeight: "600", marginTop: 4 },
  step: { color: "#111827", fontSize: 14 },
  actions: { flexDirection: "row", gap: 8, marginTop: 8 },
  primaryButton: { backgroundColor: "#0a66c2", borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14 },
  primaryText: { color: "#ffffff", fontWeight: "600" },
  secondaryButton: { backgroundColor: "#e5e7eb", borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14 },
  secondaryButtonText: { color: "#111827", fontWeight: "600" },
});
