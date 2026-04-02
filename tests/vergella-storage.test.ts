import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn().mockResolvedValue(null),
    setItem: vi.fn().mockResolvedValue(undefined),
    removeItem: vi.fn().mockResolvedValue(undefined),
  },
}));

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getAllVergelle,
  saveVergella,
  deleteVergella,
  getVirgellaById,
  generateIdLotto,
  getSettings,
  saveSettings,
  VirgellaRecord,
} from "../lib/vergella-storage";

const mockRecord: VirgellaRecord = {
  id: "test-001",
  idLotto: "VRG-26-0001",
  dataConsegna: "2026-04-01",
  cliente: "Acme Corp",
  fornitore: "Alluminio SpA",
  tipoVergella: "1370",
  diametro: "9.5",
  pesoLordo: "2000",
  pesoNetto: "1950",
  numeroColli: "4",
  allungamento: "12.5",
  caricoRottura: "185",
  caricoSnervamento: "150",
  durezza: "60",
  numeroCertificato: "CERT-001",
  colata: "A123456",
  tempra: "H12",
  iacs: "58.5",
  resistivita: "0.0295",
  caricoMeccanico: "185",
  note: "Test note",
  createdAt: new Date().toISOString(),
};

describe("vergella-storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (AsyncStorage.getItem as ReturnType<typeof vi.fn>).mockResolvedValue(null);
  });

  it("getAllVergelle restituisce array vuoto quando non ci sono dati", async () => {
    const result = await getAllVergelle();
    expect(result).toEqual([]);
  });

  it("saveVergella salva correttamente un record", async () => {
    (AsyncStorage.getItem as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    await saveVergella(mockRecord);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "vergella_records",
      expect.stringContaining("VRG-26-0001")
    );
  });

  it("getVirgellaById restituisce null se non trovato", async () => {
    (AsyncStorage.getItem as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    const result = await getVirgellaById("non-esistente");
    expect(result).toBeNull();
  });

  it("getVirgellaById restituisce il record corretto", async () => {
    (AsyncStorage.getItem as ReturnType<typeof vi.fn>).mockResolvedValue(
      JSON.stringify([mockRecord])
    );
    const result = await getVirgellaById("test-001");
    expect(result).not.toBeNull();
    expect(result?.idLotto).toBe("VRG-26-0001");
  });

  it("deleteVergella rimuove il record corretto", async () => {
    (AsyncStorage.getItem as ReturnType<typeof vi.fn>).mockResolvedValue(
      JSON.stringify([mockRecord])
    );
    await deleteVergella("test-001");
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "vergella_records",
      expect.not.stringContaining("test-001")
    );
  });

  it("generateIdLotto genera un ID nel formato corretto", async () => {
    (AsyncStorage.getItem as ReturnType<typeof vi.fn>).mockResolvedValue("0");
    const id = await generateIdLotto("VRG");
    expect(id).toMatch(/^VRG-\d{2}-\d{4}$/);
  });

  it("getSettings restituisce i valori di default", async () => {
    (AsyncStorage.getItem as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    const settings = await getSettings();
    expect(settings.prefissoLotto).toBe("VRG");
  });

  it("saveSettings salva le impostazioni", async () => {
    await saveSettings({ nomeAzienda: "Test SpA", prefissoLotto: "TST" });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "vergella_settings",
      expect.stringContaining("Test SpA")
    );
  });
});
