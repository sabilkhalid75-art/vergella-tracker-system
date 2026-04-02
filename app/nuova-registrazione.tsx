import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import {
  VirgellaRecord,
  TipoVergella,
  saveVergella,
  generateIdLotto,
  getSettings,
} from "@/lib/vergella-storage";
import { IconSymbol } from "@/components/ui/icon-symbol";

const TIPI_VERGELLA: TipoVergella[] = ["6060", "6063", "6082", "6101", "1050", "1350", "3003", "Altro"];

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.primary }]}>{title}</Text>
      <View style={[styles.sectionBody, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  );
}

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  required,
  suffix,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric" | "decimal-pad";
  required?: boolean;
  suffix?: string;
  multiline?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
        {label}
        {required && <Text style={{ color: colors.error }}> *</Text>}
      </Text>
      <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.background }]}>
        <TextInput
          style={[styles.input, { color: colors.foreground }, multiline && styles.inputMultiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder || ""}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType || "default"}
          multiline={multiline}
          returnKeyType={multiline ? "default" : "done"}
        />
        {suffix && <Text style={[styles.suffix, { color: colors.muted }]}>{suffix}</Text>}
      </View>
    </View>
  );
}

function DateField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const colors = useColors();
  const [show, setShow] = useState(false);
  const [tempDate, setTempDate] = useState(value || new Date().toISOString().split("T")[0]);

  const displayDate = value
    ? new Date(value).toLocaleDateString("it-IT")
    : "Seleziona data";

  const handleConfirm = () => {
    onChange(tempDate);
    setShow(false);
  };

  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
        {label}<Text style={{ color: colors.error }}> *</Text>
      </Text>
      <TouchableOpacity
        style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.background }]}
        onPress={() => setShow(true)}
        activeOpacity={0.7}
      >
        <Text style={[styles.input, { color: value ? colors.foreground : colors.muted }]}>
          {displayDate}
        </Text>
        <IconSymbol name="calendar" size={18} color={colors.muted} />
      </TouchableOpacity>

      <Modal visible={show} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.datePicker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.datePickerTitle, { color: colors.foreground }]}>Seleziona Data</Text>
            <TextInput
              style={[styles.dateInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
              value={tempDate}
              onChangeText={setTempDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
            />
            <Text style={[styles.dateHint, { color: colors.muted }]}>Formato: AAAA-MM-GG (es. 2026-04-01)</Text>
            <View style={styles.dateButtons}>
              <TouchableOpacity
                style={[styles.dateBtn, { borderColor: colors.border }]}
                onPress={() => setShow(false)}
                activeOpacity={0.7}
              >
                <Text style={{ color: colors.muted }}>Annulla</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dateBtn, styles.dateBtnPrimary, { backgroundColor: colors.primary }]}
                onPress={handleConfirm}
                activeOpacity={0.8}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Conferma</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function TipoSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const colors = useColors();
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
        Tipo Vergella<Text style={{ color: colors.error }}> *</Text>
      </Text>
      <TouchableOpacity
        style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.background }]}
        onPress={() => setOpen(true)}
        activeOpacity={0.7}
      >
        <Text style={[styles.input, { color: value ? colors.foreground : colors.muted }]}>
          {value || "Seleziona tipo..."}
        </Text>
        <IconSymbol name="chevron.right" size={18} color={colors.muted} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.picker, { backgroundColor: colors.surface }]}>
            <Text style={[styles.pickerTitle, { color: colors.foreground }]}>Tipo Vergella</Text>
            {TIPI_VERGELLA.map((tipo) => (
              <TouchableOpacity
                key={tipo}
                style={[
                  styles.pickerItem,
                  { borderBottomColor: colors.border },
                  value === tipo && { backgroundColor: colors.primary + "15" },
                ]}
                onPress={() => { onChange(tipo); setOpen(false); }}
                activeOpacity={0.7}
              >
                <Text style={[styles.pickerItemText, { color: value === tipo ? colors.primary : colors.foreground }]}>
                  {tipo}
                </Text>
                {value === tipo && <IconSymbol name="checkmark.circle.fill" size={20} color={colors.primary} />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.pickerCancel, { borderTopColor: colors.border }]}
              onPress={() => setOpen(false)}
              activeOpacity={0.7}
            >
              <Text style={{ color: colors.muted, fontWeight: "500" }}>Annulla</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function NuovaRegistrazioneScreen() {
  const colors = useColors();
  const router = useRouter();

  const [idLotto, setIdLotto] = useState("");
  const [dataConsegna, setDataConsegna] = useState(new Date().toISOString().split("T")[0]);
  const [cliente, setCliente] = useState(""); // NUOVO
  const [fornitore, setFornitore] = useState("");
  const [tipoVergella, setTipoVergella] = useState("");
  const [diametro, setDiametro] = useState("");
  const [pesoLordo, setPesoLordo] = useState("");
  const [pesoNetto, setPesoNetto] = useState("");
  const [numeroColli, setNumeroColli] = useState("");
  const [allungamento, setAllungamento] = useState("");
  const [caricoRottura, setCaricoRottura] = useState("");
  const [caricoSnervamento, setCaricoSnervamento] = useState("");
  const [durezza, setDurezza] = useState("");
  const [numeroCertificato, setNumeroCertificato] = useState("");
  const [colata, setColata] = useState("");
  const [tempra, setTempra] = useState(""); // NUOVO
  const [iacs, setIacs] = useState(""); // NUOVO
  const [resistivita, setResistivita] = useState(""); // NUOVO
  const [caricoMeccanico, setCaricoMeccanico] = useState(""); // NUOVO
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings().then((s) => {
      generateIdLotto(s.prefissoLotto).then(setIdLotto);
    });
  }, []);

  const handleSave = async () => {
    if (!idLotto.trim()) { Alert.alert("Errore", "ID Lotto obbligatorio"); return; }
    if (!dataConsegna) { Alert.alert("Errore", "Data consegna obbligatoria"); return; }
    if (!cliente.trim()) { Alert.alert("Errore", "Cliente obbligatorio"); return; }
    if (!tipoVergella) { Alert.alert("Errore", "Tipo vergella obbligatorio"); return; }
    if (!colata.trim()) { Alert.alert("Errore", "Colata obbligatoria"); return; }
    if (!tempra.trim()) { Alert.alert("Errore", "Tempra obbligatoria"); return; }
    if (!iacs.trim()) { Alert.alert("Errore", "IACS obbligatorio"); return; }
    if (!resistivita.trim()) { Alert.alert("Errore", "Resistività obbligatoria"); return; }
    if (!caricoMeccanico.trim()) { Alert.alert("Errore", "Carico meccanico obbligatorio"); return; }

    setSaving(true);
    try {
      const record: VirgellaRecord = {
        id: Date.now().toString(),
        idLotto: idLotto.trim(),
        dataConsegna,
        cliente: cliente.trim(),
        fornitore: fornitore.trim(),
        tipoVergella,
        diametro: diametro.trim(),
        pesoLordo: pesoLordo.trim(),
        pesoNetto: pesoNetto.trim(),
        numeroColli: numeroColli.trim(),
        allungamento: allungamento.trim(),
        caricoRottura: caricoRottura.trim(),
        caricoSnervamento: caricoSnervamento.trim(),
        durezza: durezza.trim(),
        numeroCertificato: numeroCertificato.trim(),
        colata: colata.trim(),
        tempra: tempra.trim(),
        iacs: iacs.trim(),
        resistivita: resistivita.trim(),
        caricoMeccanico: caricoMeccanico.trim(),
        note: note.trim(),
        createdAt: new Date().toISOString(),
      };
      await saveVergella(record);
      router.replace({ pathname: "/dettaglio", params: { id: record.id } } as never);
    } catch {
      Alert.alert("Errore", "Impossibile salvare la registrazione");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <IconSymbol name="arrow.left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nuova Registrazione</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FormSection title="DATI GENERALI">
          <FormField label="ID Lotto" value={idLotto} onChangeText={setIdLotto} required placeholder="es. VRG-26-0001" />
          <DateField label="Data Consegna" value={dataConsegna} onChange={setDataConsegna} />
          <FormField label="Cliente" value={cliente} onChangeText={setCliente} required placeholder="Nome cliente" />
          <FormField label="Fornitore" value={fornitore} onChangeText={setFornitore} placeholder="Nome fornitore" />
          <TipoSelector value={tipoVergella} onChange={setTipoVergella} />
          <FormField label="Diametro" value={diametro} onChangeText={setDiametro} keyboardType="decimal-pad" suffix="mm" placeholder="es. 9.5" />
          <FormField label="N° Colli / Matassoni" value={numeroColli} onChangeText={setNumeroColli} keyboardType="numeric" placeholder="es. 4" />
        </FormSection>

        <FormSection title="DATI PESO">
          <FormField label="Peso Lordo" value={pesoLordo} onChangeText={setPesoLordo} keyboardType="decimal-pad" suffix="kg" placeholder="es. 2000" />
          <FormField label="Peso Netto" value={pesoNetto} onChangeText={setPesoNetto} keyboardType="decimal-pad" suffix="kg" placeholder="es. 1950" />
        </FormSection>

        <FormSection title="DATI TECNICI (da certificato)">
          <FormField label="Allungamento" value={allungamento} onChangeText={setAllungamento} keyboardType="decimal-pad" suffix="%" placeholder="es. 12.5" />
          <FormField label="Carico di Rottura" value={caricoRottura} onChangeText={setCaricoRottura} keyboardType="decimal-pad" suffix="MPa" placeholder="es. 185" />
          <FormField label="Carico di Snervamento" value={caricoSnervamento} onChangeText={setCaricoSnervamento} keyboardType="decimal-pad" suffix="MPa" placeholder="es. 150" />
          <FormField label="Durezza" value={durezza} onChangeText={setDurezza} keyboardType="decimal-pad" suffix="HB" placeholder="es. 60" />
        </FormSection>

        <FormSection title="TRACCIABILITÀ E PROPRIETÀ">
          <FormField label="N° Certificato" value={numeroCertificato} onChangeText={setNumeroCertificato} placeholder="es. CERT-2026-001" />
          <FormField label="Colata / Heat Number" value={colata} onChangeText={setColata} required placeholder="es. A123456" />
          <FormField label="Tempra" value={tempra} onChangeText={setTempra} required placeholder="es. H12" />
          <FormField label="IACS (%)" value={iacs} onChangeText={setIacs} required keyboardType="decimal-pad" placeholder="es. 58.5" />
          <FormField label="Resistività (Ω·mm²/m)" value={resistivita} onChangeText={setResistivita} required keyboardType="decimal-pad" placeholder="es. 0.0295" />
          <FormField label="Carico Meccanico (MPa)" value={caricoMeccanico} onChangeText={setCaricoMeccanico} required keyboardType="decimal-pad" placeholder="es. 185" />
        </FormSection>

        <FormSection title="NOTE">
          <FormField label="Note aggiuntive" value={note} onChangeText={setNote} placeholder="Eventuali note..." multiline />
        </FormSection>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saving ? colors.muted : colors.primary }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <IconSymbol name="checkmark.circle.fill" size={22} color="#fff" />
          <Text style={styles.saveBtnText}>{saving ? "Salvataggio..." : "Salva e Genera Etichetta"}</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#fff" },
  content: { padding: 16 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: "700", letterSpacing: 1, marginBottom: 8 },
  sectionBody: { borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  field: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 0.5 },
  fieldLabel: { fontSize: 12, fontWeight: "500", marginBottom: 6 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === "ios" ? 10 : 6,
    minHeight: 42,
  },
  input: { flex: 1, fontSize: 15, lineHeight: 20 },
  inputMultiline: { minHeight: 80, textAlignVertical: "top" },
  suffix: { fontSize: 13, marginLeft: 6, fontWeight: "500" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  datePicker: {
    width: "100%",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  datePickerTitle: { fontSize: 17, fontWeight: "700", marginBottom: 16 },
  dateInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  dateHint: { fontSize: 12, marginBottom: 20 },
  dateButtons: { flexDirection: "row", gap: 12 },
  dateBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
  },
  dateBtnPrimary: { borderWidth: 0 },
  picker: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    maxHeight: "80%",
  },
  pickerTitle: { fontSize: 17, fontWeight: "700", padding: 20, paddingBottom: 12 },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
  },
  pickerItemText: { fontSize: 16 },
  pickerCancel: {
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
  },
});
