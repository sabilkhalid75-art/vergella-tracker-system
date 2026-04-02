import AsyncStorage from "@react-native-async-storage/async-storage";

export type TipoVergella =
  | "6060"
  | "6063"
  | "6082"
  | "6101"
  | "1050"
  | "1350"
  | "3003"
  | "Altro";

export interface VirgellaRecord {
  id: string;
  idLotto: string;
  dataConsegna: string; // ISO date string
  cliente: string; // NUOVO - Nome cliente (obbligatorio)
  fornitore: string;
  tipoVergella: TipoVergella | string;
  diametro: string; // mm
  pesoLordo: string; // kg
  pesoNetto: string; // kg
  numeroColli: string;
  allungamento: string; // %
  caricoRottura: string; // MPa
  caricoSnervamento: string; // MPa
  durezza: string; // HB
  numeroCertificato: string;
  colata: string; // Heat Number (obbligatorio)
  tempra: string; // NUOVO - H11, H12, H13, etc. (obbligatorio)
  iacs: string; // NUOVO - Percentuale conduttività (obbligatorio)
  resistivita: string; // NUOVO - Ω·mm²/m (obbligatorio)
  caricoMeccanico: string; // NUOVO - MPa (obbligatorio)
  note: string;
  createdAt: string; // ISO timestamp
}

const STORAGE_KEY = "vergella_records";
const SETTINGS_KEY = "vergella_settings";
const COUNTER_KEY = "vergella_counter";

export interface AppSettings {
  nomeAzienda: string;
  prefissoLotto: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  nomeAzienda: "Azienda",
  prefissoLotto: "VRG",
};

// ---- Settings ----

export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// ---- Counter / ID generation ----

async function getNextCounter(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(COUNTER_KEY);
    const current = raw ? parseInt(raw, 10) : 0;
    const next = current + 1;
    await AsyncStorage.setItem(COUNTER_KEY, String(next));
    return next;
  } catch {
    return Date.now();
  }
}

export async function generateIdLotto(prefisso: string): Promise<string> {
  const counter = await getNextCounter();
  const year = new Date().getFullYear().toString().slice(-2);
  const num = String(counter).padStart(4, "0");
  return `${prefisso}-${year}-${num}`;
}

// ---- CRUD ----

export async function getAllVergelle(): Promise<VirgellaRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const records: VirgellaRecord[] = JSON.parse(raw);
    // Sort by createdAt descending
    return records.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function getVirgellaById(id: string): Promise<VirgellaRecord | null> {
  const all = await getAllVergelle();
  return all.find((r) => r.id === id) ?? null;
}

export async function saveVergella(record: VirgellaRecord): Promise<void> {
  const all = await getAllVergelle();
  const existing = all.findIndex((r) => r.id === record.id);
  if (existing >= 0) {
    all[existing] = record;
  } else {
    all.push(record);
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export async function deleteVergella(id: string): Promise<void> {
  const all = await getAllVergelle();
  const filtered = all.filter((r) => r.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export async function clearAllVergelle(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  await AsyncStorage.removeItem(COUNTER_KEY);
}

export async function exportCSV(): Promise<string> {
  const all = await getAllVergelle();
  const headers = [
    "ID Lotto",
    "Data Consegna",
    "Fornitore",
    "Tipo Vergella",
    "Diametro (mm)",
    "Peso Lordo (kg)",
    "Peso Netto (kg)",
    "N° Colli",
    "Allungamento (%)",
    "Carico Rottura (MPa)",
    "Carico Snervamento (MPa)",
    "Durezza (HB)",
    "N° Certificato",
    "Colata",
    "Note",
    "Data Registrazione",
  ];
  const rows = all.map((r) => [
    r.idLotto,
    r.dataConsegna,
    r.fornitore,
    r.tipoVergella,
    r.diametro,
    r.pesoLordo,
    r.pesoNetto,
    r.numeroColli,
    r.allungamento,
    r.caricoRottura,
    r.caricoSnervamento,
    r.durezza,
    r.numeroCertificato,
    r.colata,
    r.note,
    r.createdAt,
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  return csv;
}
