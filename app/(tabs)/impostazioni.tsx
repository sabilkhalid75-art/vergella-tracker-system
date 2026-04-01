import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { getSettings, saveSettings, clearAllVergelle, exportCSV, AppSettings } from "@/lib/vergella-storage";
import { IconSymbol } from "@/components/ui/icon-symbol";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";

function SettingRow({ label, value, onChangeText, placeholder }: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  const colors = useColors();
  return (
    <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.settingLabel, { color: colors.foreground }]}>{label}</Text>
      <TextInput
        style={[styles.settingInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="done"
      />
    </View>
  );
}

function ActionRow({ icon, label, sublabel, color, onPress }: {
  icon: string;
  label: string;
  sublabel?: string;
  color?: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.actionRow, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.actionIcon, { backgroundColor: (color || colors.primary) + "15" }]}>
        <IconSymbol name={icon as never} size={20} color={color || colors.primary} />
      </View>
      <View style={styles.actionText}>
        <Text style={[styles.actionLabel, { color: color || colors.foreground }]}>{label}</Text>
        {sublabel && <Text style={[styles.actionSublabel, { color: colors.muted }]}>{sublabel}</Text>}
      </View>
      <IconSymbol name="chevron.right" size={16} color={colors.muted} />
    </TouchableOpacity>
  );
}

export default function ImpostazioniScreen() {
  const colors = useColors();
  const [settings, setSettings] = useState<AppSettings>({ nomeAzienda: "", prefissoLotto: "VRG" });
  const [saved, setSaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getSettings().then(setSettings);
    }, [])
  );

  const handleSave = async () => {
    await saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExportCSV = async () => {
    try {
      const csv = await exportCSV();
      const path = FileSystem.cacheDirectory + "vergelle_export.csv";
      await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(path, { mimeType: "text/csv", dialogTitle: "Esporta Vergelle CSV" });
      } else {
        Alert.alert("Esportazione", "File salvato in: " + path);
      }
    } catch (e) {
      Alert.alert("Errore", "Impossibile esportare i dati");
    }
  };

  const handleClearAll = () => {
    Alert.alert(
      "Cancella Tutti i Dati",
      "Questa azione eliminerà TUTTE le registrazioni in modo permanente. Sei sicuro?",
      [
        { text: "Annulla", style: "cancel" },
        {
          text: "Cancella Tutto",
          style: "destructive",
          onPress: async () => {
            await clearAllVergelle();
            Alert.alert("Completato", "Tutti i dati sono stati eliminati.");
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Impostazioni</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Configurazione Azienda */}
        <Text style={[styles.groupTitle, { color: colors.muted }]}>CONFIGURAZIONE AZIENDA</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow
            label="Nome Azienda"
            value={settings.nomeAzienda}
            onChangeText={(v) => setSettings((s) => ({ ...s, nomeAzienda: v }))}
            placeholder="es. Alluminio SpA"
          />
          <SettingRow
            label="Prefisso ID Lotto"
            value={settings.prefissoLotto}
            onChangeText={(v) => setSettings((s) => ({ ...s, prefissoLotto: v.toUpperCase() }))}
            placeholder="es. VRG"
          />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saved ? colors.success : colors.primary }]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <IconSymbol name={saved ? "checkmark.circle.fill" : "checkmark.circle.fill"} size={20} color="#fff" />
          <Text style={styles.saveBtnText}>{saved ? "Salvato!" : "Salva Impostazioni"}</Text>
        </TouchableOpacity>

        {/* Gestione Dati */}
        <Text style={[styles.groupTitle, { color: colors.muted }]}>GESTIONE DATI</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ActionRow
            icon="square.and.arrow.up"
            label="Esporta CSV"
            sublabel="Scarica tutte le registrazioni in formato CSV"
            onPress={handleExportCSV}
          />
          <ActionRow
            icon="trash.fill"
            label="Cancella Tutti i Dati"
            sublabel="Elimina permanentemente tutte le registrazioni"
            color={colors.error}
            onPress={handleClearAll}
          />
        </View>

        {/* Info App */}
        <Text style={[styles.groupTitle, { color: colors.muted }]}>INFORMAZIONI</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.infoLabel, { color: colors.muted }]}>Versione App</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>1.0.0</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.infoLabel, { color: colors.muted }]}>Sviluppato per</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>Tracciabilità Vergella</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomColor: "transparent" }]}>
            <Text style={[styles.infoLabel, { color: colors.muted }]}>Storage</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>Locale (AsyncStorage)</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#fff" },
  content: { padding: 16 },
  groupTitle: { fontSize: 11, fontWeight: "700", letterSpacing: 1, marginBottom: 8, marginTop: 8 },
  group: { borderRadius: 12, borderWidth: 1, overflow: "hidden", marginBottom: 20 },
  settingRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  settingLabel: { fontSize: 13, fontWeight: "500", marginBottom: 6 },
  settingInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 24,
  },
  saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    gap: 12,
  },
  actionIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  actionText: { flex: 1 },
  actionLabel: { fontSize: 15, fontWeight: "500" },
  actionSublabel: { fontSize: 12, marginTop: 2 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  infoLabel: { fontSize: 13 },
  infoValue: { fontSize: 13, fontWeight: "500" },
});
