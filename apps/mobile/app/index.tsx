import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ZJA · Acciones</Text>
      <Text style={styles.empty}>Sin acciones pendientes.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
    padding: 24,
  },
  title: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  empty: {
    color: "#111827",
    fontSize: 16,
  },
});
