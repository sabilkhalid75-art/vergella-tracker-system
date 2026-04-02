import React, { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { getVirgellaById, getSettings, VirgellaRecord, AppSettings } from "@/lib/vergella-storage";
import { IconSymbol } from "@/components/ui/icon-symbol";
import QRCode from "react-native-qrcode-svg";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

function LabelPreview({ record, settings }: { record: VirgellaRecord; settings: AppSettings }) {
  const dataConsegna = new Date(record.dataConsegna).toLocaleDateString("it-IT");
  const dataReg = new Date(record.createdAt).toLocaleDateString("it-IT");

  // QR data: JSON compatto con i dati chiave per la tracciabilità
  const qrData = JSON.stringify({
    id: record.idLotto,
    tipo: record.tipoVergella,
    forn: record.fornitore,
    data: record.dataConsegna,
    pn: record.pesoNetto,
    cert: record.numeroCertificato,
    col: record.colata,
  });

  return (
    <View style={labelStyles.label}>
      {/* Header etichetta */}
      <View style={labelStyles.labelHeader}>
        <View style={labelStyles.labelHeaderLeft}>
          <Text style={labelStyles.companyName}>{settings.nomeAzienda || "AZIENDA"}</Text>
          <Text style={labelStyles.labelSubtitle}>ETICHETTA INTERNA — VERGELLA IN ENTRATA</Text>
        </View>
        <View style={labelStyles.qrContainer}>
          <QRCode
            value={qrData}
            size={80}
            backgroundColor="white"
            color="#1B4F72"
          />
        </View>
      </View>

      <View style={labelStyles.divider} />

      {/* ID Lotto grande */}
      <View style={labelStyles.idSection}>
        <Text style={labelStyles.idLabel}>ID LOTTO</Text>
        <Text style={labelStyles.idValue}>{record.idLotto}</Text>
      </View>

      <View style={labelStyles.divider} />

      {/* Dati principali in griglia */}
      <View style={labelStyles.grid}>
        <View style={labelStyles.gridCell}>
          <Text style={labelStyles.cellLabel}>TIPO VERGELLA</Text>
          <Text style={labelStyles.cellValue}>{record.tipoVergella}</Text>
        </View>
        <View style={[labelStyles.gridCell, labelStyles.gridCellBorder]}>
          <Text style={labelStyles.cellLabel}>FORNITORE</Text>
          <Text style={labelStyles.cellValue}>{record.fornitore || "—"}</Text>
        </View>
        <View style={labelStyles.gridCell}>
          <Text style={labelStyles.cellLabel}>DATA CONSEGNA</Text>
          <Text style={labelStyles.cellValue}>{dataConsegna}</Text>
        </View>
        <View style={[labelStyles.gridCell, labelStyles.gridCellBorder]}>
          <Text style={labelStyles.cellLabel}>DIAMETRO</Text>
          <Text style={labelStyles.cellValue}>{record.diametro ? `${record.diametro} mm` : "—"}</Text>
        </View>
      </View>

      <View style={labelStyles.divider} />

      {/* Dati peso */}
      <View style={labelStyles.grid}>
        <View style={labelStyles.gridCell}>
          <Text style={labelStyles.cellLabel}>PESO LORDO</Text>
          <Text style={labelStyles.cellValue}>{record.pesoLordo ? `${record.pesoLordo} kg` : "—"}</Text>
        </View>
        <View style={[labelStyles.gridCell, labelStyles.gridCellBorder]}>
          <Text style={labelStyles.cellLabel}>PESO NETTO</Text>
          <Text style={[labelStyles.cellValue, { fontWeight: "900" }]}>{record.pesoNetto ? `${record.pesoNetto} kg` : "—"}</Text>
        </View>
        <View style={labelStyles.gridCell}>
          <Text style={labelStyles.cellLabel}>N° COLLI</Text>
          <Text style={labelStyles.cellValue}>{record.numeroColli || "—"}</Text>
        </View>
        <View style={[labelStyles.gridCell, labelStyles.gridCellBorder]}>
          <Text style={labelStyles.cellLabel}>DUREZZA</Text>
          <Text style={labelStyles.cellValue}>{record.durezza ? `${record.durezza} HB` : "—"}</Text>
        </View>
      </View>

      <View style={labelStyles.divider} />

      {/* Dati tecnici */}
      <View style={labelStyles.grid}>
        <View style={labelStyles.gridCell}>
          <Text style={labelStyles.cellLabel}>ALLUNGAMENTO</Text>
          <Text style={labelStyles.cellValue}>{record.allungamento ? `${record.allungamento}%` : "—"}</Text>
        </View>
        <View style={[labelStyles.gridCell, labelStyles.gridCellBorder]}>
          <Text style={labelStyles.cellLabel}>CARICO ROTTURA</Text>
          <Text style={labelStyles.cellValue}>{record.caricoRottura ? `${record.caricoRottura} MPa` : "—"}</Text>
        </View>
        <View style={labelStyles.gridCell}>
          <Text style={labelStyles.cellLabel}>CARICO SNERVAM.</Text>
          <Text style={labelStyles.cellValue}>{record.caricoSnervamento ? `${record.caricoSnervamento} MPa` : "—"}</Text>
        </View>
        <View style={[labelStyles.gridCell, labelStyles.gridCellBorder]}>
          <Text style={labelStyles.cellLabel}>COLATA</Text>
          <Text style={labelStyles.cellValue}>{record.colata || "—"}</Text>
        </View>
      </View>

      <View style={labelStyles.divider} />

      {/* Certificato */}
      <View style={labelStyles.certRow}>
        <View style={{ flex: 1 }}>
          <Text style={labelStyles.cellLabel}>N° CERTIFICATO</Text>
          <Text style={[labelStyles.cellValue, { fontSize: 14 }]}>{record.numeroCertificato || "—"}</Text>
        </View>
        <View style={{ flex: 1, alignItems: "flex-end" }}>
          <Text style={labelStyles.cellLabel}>DATA REGISTRAZIONE</Text>
          <Text style={labelStyles.cellValue}>{dataReg}</Text>
        </View>
      </View>

      {record.note ? (
        <>
          <View style={labelStyles.divider} />
          <View style={labelStyles.noteRow}>
            <Text style={labelStyles.cellLabel}>NOTE: </Text>
            <Text style={[labelStyles.cellValue, { fontSize: 11 }]}>{record.note}</Text>
          </View>
        </>
      ) : null}

      {/* Footer */}
      <View style={labelStyles.footer}>
        <Text style={labelStyles.footerText}>Uso interno — Non rimuovere</Text>
        <Text style={labelStyles.footerText}>{record.id}</Text>
      </View>
    </View>
  );
}

function buildHtmlLabel(record: VirgellaRecord, settings: AppSettings): string {
  const dataConsegna = new Date(record.dataConsegna).toLocaleDateString("it-IT");
  const dataReg = new Date(record.createdAt).toLocaleDateString("it-IT");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, sans-serif; background: white; }
  .label {
    width: 148mm;
    border: 2px solid #1B4F72;
    padding: 10px;
    margin: 10px auto;
    page-break-inside: avoid;
  }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
  .company { font-size: 16px; font-weight: 900; color: #1B4F72; }
  .subtitle { font-size: 8px; color: #555; margin-top: 2px; letter-spacing: 0.5px; }
  .divider { border-top: 1px solid #1B4F72; margin: 6px 0; }
  .id-section { text-align: center; padding: 6px 0; }
  .id-label { font-size: 9px; color: #555; letter-spacing: 1px; }
  .id-value { font-size: 28px; font-weight: 900; color: #1B4F72; letter-spacing: 2px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
  .cell { padding: 5px 6px; border-right: 0.5px solid #ccc; }
  .cell:nth-child(2n) { border-right: none; }
  .cell-label { font-size: 7px; color: #888; letter-spacing: 0.5px; text-transform: uppercase; }
  .cell-value { font-size: 13px; font-weight: 700; color: #1C2833; margin-top: 1px; }
  .cert-row { display: flex; justify-content: space-between; padding: 5px 6px; }
  .cert-right { text-align: right; }
  .note-row { padding: 5px 6px; }
  .footer { background: #1B4F72; color: white; display: flex; justify-content: space-between; padding: 4px 8px; margin-top: 8px; font-size: 8px; }
  .qr-placeholder { width: 80px; height: 80px; border: 1px solid #1B4F72; display: flex; align-items: center; justify-content: center; font-size: 8px; color: #1B4F72; text-align: center; }
</style>
</head>
<body>
<div class="label">
  <div class="header">
    <div>
      <div class="company">${settings.nomeAzienda || "AZIENDA"}</div>
      <div class="subtitle">ETICHETTA INTERNA — VERGELLA IN ENTRATA</div>
    </div>
    <div class="qr-placeholder">QR<br>CODE<br>${record.idLotto}</div>
  </div>
  <div class="divider"></div>
  <div class="id-section">
    <div class="id-label">ID LOTTO</div>
    <div class="id-value">${record.idLotto}</div>
  </div>
  <div class="divider"></div>
  <div class="grid">
    <div class="cell"><div class="cell-label">TIPO VERGELLA</div><div class="cell-value">${record.tipoVergella}</div></div>
    <div class="cell"><div class="cell-label">FORNITORE</div><div class="cell-value">${record.fornitore || "—"}</div></div>
    <div class="cell"><div class="cell-label">DATA CONSEGNA</div><div class="cell-value">${dataConsegna}</div></div>
    <div class="cell"><div class="cell-label">DIAMETRO</div><div class="cell-value">${record.diametro ? record.diametro + " mm" : "—"}</div></div>
  </div>
  <div class="divider"></div>
  <div class="grid">
    <div class="cell"><div class="cell-label">PESO LORDO</div><div class="cell-value">${record.pesoLordo ? record.pesoLordo + " kg" : "—"}</div></div>
    <div class="cell"><div class="cell-label">PESO NETTO</div><div class="cell-value" style="font-weight:900">${record.pesoNetto ? record.pesoNetto + " kg" : "—"}</div></div>
    <div class="cell"><div class="cell-label">N° COLLI</div><div class="cell-value">${record.numeroColli || "—"}</div></div>
    <div class="cell"><div class="cell-label">DUREZZA</div><div class="cell-value">${record.durezza ? record.durezza + " HB" : "—"}</div></div>
  </div>
  <div class="divider"></div>
  <div class="grid">
    <div class="cell"><div class="cell-label">ALLUNGAMENTO</div><div class="cell-value">${record.allungamento ? record.allungamento + "%" : "—"}</div></div>
    <div class="cell"><div class="cell-label">CARICO ROTTURA</div><div class="cell-value">${record.caricoRottura ? record.caricoRottura + " MPa" : "—"}</div></div>
    <div class="cell"><div class="cell-label">CARICO SNERVAM.</div><div class="cell-value">${record.caricoSnervamento ? record.caricoSnervamento + " MPa" : "—"}</div></div>
    <div class="cell"><div class="cell-label">COLATA</div><div class="cell-value">${record.colata || "—"}</div></div>
  </div>
  <div class="divider"></div>
  <div class="cert-row">
    <div>
      <div class="cell-label">N° CERTIFICATO</div>
      <div class="cell-value" style="font-size:14px">${record.numeroCertificato || "—"}</div>
    </div>
    <div class="cert-right">
      <div class="cell-label">DATA REGISTRAZIONE</div>
      <div class="cell-value">${dataReg}</div>
    </div>
  </div>
  ${record.note ? `<div class="divider"></div><div class="note-row"><span class="cell-label">NOTE: </span><span class="cell-value" style="font-size:11px">${record.note}</span></div>` : ""}
  <div class="footer">
    <span>Uso interno — Non rimuovere</span>
    <span>${record.id}</span>
  </div>
</div>
</body>
</html>`;
}

export default function EtichettaScreen() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<VirgellaRecord | null>(null);
  const [settings, setSettings] = useState<AppSettings>({ nomeAzienda: "", prefissoLotto: "VRG" });
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      Promise.all([getVirgellaById(id), getSettings()]).then(([r, s]) => {
        setRecord(r);
        setSettings(s);
        setLoading(false);
      });
    }, [id])
  );

  const handlePrint = async () => {
    if (!record) return;
    setPrinting(true);
    try {
      const html = buildHtmlLabel(record, settings);
      if (Platform.OS === "web") {
        // Su web: apri finestra di stampa
        const w = window.open("", "_blank");
        if (w) {
          w.document.write(html);
          w.document.close();
          w.print();
        }
      } else {
        await Print.printAsync({ html });
      }
    } catch (e) {
      Alert.alert("Errore", "Impossibile avviare la stampa");
    } finally {
      setPrinting(false);
    }
  };

  const handleShare = async () => {
    if (!record) return;
    setPrinting(true);
    try {
      const html = buildHtmlLabel(record, settings);
      const { uri } = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: `Etichetta ${record.idLotto}`,
        });
      } else {
        Alert.alert("PDF Salvato", `File salvato in: ${uri}`);
      }
    } catch (e) {
      Alert.alert("Errore", "Impossibile generare il PDF");
    } finally {
      setPrinting(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <ActivityIndicator color={colors.primary} style={{ flex: 1 }} />
      </ScreenContainer>
    );
  }

  if (!record) {
    return (
      <ScreenContainer>
        <View style={styles.center}>
          <Text style={{ color: colors.foreground }}>Registrazione non trovata</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <IconSymbol name="arrow.left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Etichetta Interna</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.hint, { color: colors.muted }]}>
          Anteprima etichetta da stampare e applicare sul matassone
        </Text>

        {/* Preview etichetta */}
        <View style={[styles.previewContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <LabelPreview record={record} settings={settings} />
        </View>

        {/* Pulsanti azione */}
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: colors.primary }, printing && { opacity: 0.6 }]}
          onPress={handlePrint}
          disabled={printing}
          activeOpacity={0.85}
        >
          {printing ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <IconSymbol name="printer.fill" size={20} color="#fff" />
          )}
          <Text style={styles.btnText}>Stampa Etichetta</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.btnOutline, { borderColor: colors.primary }, printing && { opacity: 0.6 }]}
          onPress={handleShare}
          disabled={printing}
          activeOpacity={0.85}
        >
          <IconSymbol name="square.and.arrow.up" size={20} color={colors.primary} />
          <Text style={[styles.btnText, { color: colors.primary }]}>Condividi PDF</Text>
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
  hint: { fontSize: 13, textAlign: "center", marginBottom: 16, lineHeight: 18 },
  previewContainer: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  btnOutline: {
    backgroundColor: "transparent",
    borderWidth: 2,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});

// Stili etichetta
const labelStyles = StyleSheet.create({
  label: {
    borderWidth: 2,
    borderColor: "#1B4F72",
    padding: 10,
    backgroundColor: "white",
    borderRadius: 4,
  },
  labelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  labelHeaderLeft: { flex: 1, marginRight: 10 },
  companyName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1B4F72",
    letterSpacing: 0.5,
  },
  labelSubtitle: {
    fontSize: 8,
    color: "#555",
    marginTop: 2,
    letterSpacing: 0.5,
  },
  qrContainer: { alignItems: "center" },
  divider: { borderTopWidth: 1, borderTopColor: "#1B4F72", marginVertical: 6 },
  idSection: { alignItems: "center", paddingVertical: 4 },
  idLabel: { fontSize: 9, color: "#555", letterSpacing: 1 },
  idValue: { fontSize: 26, fontWeight: "900", color: "#1B4F72", letterSpacing: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  gridCell: { width: "50%", padding: 5 },
  gridCellBorder: { borderLeftWidth: 0.5, borderLeftColor: "#ccc" },
  cellLabel: { fontSize: 8, color: "#888", letterSpacing: 0.5 },
  cellValue: { fontSize: 13, fontWeight: "700", color: "#1C2833", marginTop: 1 },
  certRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 5,
  },
  noteRow: { padding: 5, flexDirection: "row", flexWrap: "wrap" },
  footer: {
    backgroundColor: "#1B4F72",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 5,
    marginTop: 6,
    borderRadius: 2,
  },
  footerText: { color: "white", fontSize: 8 },
});
