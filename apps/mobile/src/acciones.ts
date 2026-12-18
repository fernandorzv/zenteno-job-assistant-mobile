import AsyncStorage from "@react-native-async-storage/async-storage";

export type Accion = {
  id: string;
  tipo: string;
  motivo: string;
  remitente: string;
  empresa: string;
  asunto: string;
  pasos: string[];
  enlace: string;
  fecha: string;
  estado: "nueva" | "atendida";
};

const STORAGE_KEY = "zja.acciones";
const TIPOS_VALIDOS = new Set([
  "ENTREVISTA",
  "PRUEBA_TECNICA",
  "VERIFICACION",
  "OFERTA",
  "DOCUMENTOS",
  "MENSAJE_RECLUTADOR",
  "OTRO",
]);

function texto(data: Record<string, unknown>, key: string): string {
  return typeof data[key] === "string" ? (data[key] as string) : "";
}

export function parseAccion(data: unknown): Accion | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return null;
  }

  const record = data as Record<string, unknown>;
  const id = texto(record, "id");
  const enlace = texto(record, "enlace");
  if (
    record.v !== "1" ||
    !/^[^:]{1,100}:\d{1,16}$/.test(id) ||
    !enlace.startsWith("https://mail.google.com/")
  ) {
    return null;
  }

  let pasos: unknown;
  try {
    pasos = JSON.parse(texto(record, "pasos"));
  } catch {
    return null;
  }
  if (!Array.isArray(pasos) || !pasos.every((paso) => typeof paso === "string")) {
    return null;
  }

  const tipo = texto(record, "tipo");
  return {
    id,
    tipo: TIPOS_VALIDOS.has(tipo) ? tipo : "OTRO",
    motivo: texto(record, "motivo"),
    remitente: texto(record, "remitente"),
    empresa: texto(record, "empresa"),
    asunto: texto(record, "asunto"),
    pasos,
    enlace,
    fecha: texto(record, "fecha"),
    estado: "nueva",
  };
}

async function leerAcciones(): Promise<Accion[]> {
  const value = await AsyncStorage.getItem(STORAGE_KEY);
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as Accion[]) : [];
  } catch {
    return [];
  }
}

function fechaNumerica(accion: Accion): number {
  const time = Date.parse(accion.fecha);
  return Number.isNaN(time) ? 0 : time;
}

export async function guardarAccion(accion: Accion): Promise<void> {
  const acciones = await leerAcciones();
  const existente = acciones.find((item) => item.id === accion.id);
  const actualizada = {
    ...accion,
    estado: existente?.estado === "atendida" ? "atendida" : accion.estado,
  } as Accion;
  const siguientes = acciones.filter((item) => item.id !== accion.id);
  siguientes.push(actualizada);
  siguientes.sort((a, b) => fechaNumerica(a) - fechaNumerica(b));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(siguientes.slice(-100)));
}

export async function listarAcciones(): Promise<Accion[]> {
  const acciones = await leerAcciones();
  return acciones.sort((a, b) => fechaNumerica(b) - fechaNumerica(a));
}

export async function marcarAtendida(id: string): Promise<void> {
  const acciones = await leerAcciones();
  const siguientes = acciones.map((accion) =>
    accion.id === id ? { ...accion, estado: "atendida" as const } : accion,
  );
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(siguientes));
}
