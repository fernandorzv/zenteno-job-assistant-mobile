import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  guardarAccion,
  listarAcciones,
  marcarAtendida,
  parseAccion,
  type Accion,
} from "../src/acciones";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

const aviso = {
  v: "1",
  id: "mensaje:1",
  tipo: "ENTREVISTA",
  motivo: "mensaje_nuevo",
  remitente: "Ana",
  empresa: "Empresa",
  asunto: "Entrevista",
  pasos: '["Confirmar horario"]',
  enlace: "https://mail.google.com/mail/u/0/#inbox/1",
  fecha: "2026-12-18T12:00:00.000Z",
};

function accion(id: string, fecha: string): Accion {
  return {
    id,
    tipo: "ENTREVISTA",
    motivo: "mensaje_nuevo",
    remitente: "Ana",
    empresa: "Empresa",
    asunto: "Entrevista",
    pasos: ["Confirmar horario"],
    enlace: "https://mail.google.com/mail/u/0/#inbox/1",
    fecha,
    estado: "nueva",
  };
}

describe("parseAccion", () => {
  it("convierte un aviso válido", () => {
    expect(parseAccion(aviso)).toEqual({
      id: aviso.id,
      tipo: aviso.tipo,
      motivo: aviso.motivo,
      remitente: aviso.remitente,
      empresa: aviso.empresa,
      asunto: aviso.asunto,
      pasos: ["Confirmar horario"],
      enlace: aviso.enlace,
      fecha: aviso.fecha,
      estado: "nueva",
    });
  });

  it.each([
    ["versión", { ...aviso, v: "2" }],
    ["id", { ...aviso, id: "invalido" }],
    ["pasos", { ...aviso, pasos: '["texto",1]' }],
    ["enlace", { ...aviso, enlace: "https://example.com" }],
  ])("rechaza un aviso con %s inválido", (_label, data) => {
    expect(parseAccion(data)).toBeNull();
  });

  it("convierte tipos desconocidos en OTRO", () => {
    expect(parseAccion({ ...aviso, tipo: "TIPO_NUEVO" })?.tipo).toBe("OTRO");
  });
});

describe("almacenamiento de acciones", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("reemplaza por id, conserva atendida y respeta el máximo de 100", async () => {
    const original = accion("mensaje:1", "2026-12-18T10:00:00.000Z");
    await guardarAccion({ ...original, estado: "atendida" });
    await guardarAccion({ ...original, asunto: "Actualizado", estado: "nueva" });
    expect((await listarAcciones())[0]).toMatchObject({ asunto: "Actualizado", estado: "atendida" });

    for (let index = 0; index < 101; index += 1) {
      await guardarAccion(accion(`mensaje:${index + 2}`, new Date(Date.UTC(2027, 0, 1, 0, index)).toISOString()));
    }
    const acciones = await listarAcciones();
    expect(acciones).toHaveLength(100);
    expect(acciones.some((item) => item.id === "mensaje:1")).toBe(false);
  });

  it("marca atendida y lista de la más reciente a la más antigua", async () => {
    await guardarAccion(accion("mensaje:1", "2026-12-18T10:00:00.000Z"));
    await guardarAccion(accion("mensaje:2", "2026-12-19T10:00:00.000Z"));
    await marcarAtendida("mensaje:2");
    const acciones = await listarAcciones();
    expect(acciones.map((item) => item.id)).toEqual(["mensaje:2", "mensaje:1"]);
    expect(acciones[0].estado).toBe("atendida");
  });
});
