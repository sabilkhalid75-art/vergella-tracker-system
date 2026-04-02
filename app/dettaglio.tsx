import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { getVirgellaById, deleteVergella, VirgellaRecord } from "@/lib/vergella-storage";
import { IconSymbol } from "@/components/ui/icon-symbol";

function DataRow({ label, value, suffix }: { label: string; value?: string; suffix?: string }) {
  const colors = useColors();
  if (!value) return null;
  return (
    <View style={[styles.dataRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.dataLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.dataValue, { color: colors.foreground }]}>
        {value}{suffix ? ` ${suffix}` : ""}
      </Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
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

export default function DettaglioScreen() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [record, setRecord] = useState<VirgellaRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      setLoading(true);
      getVirgellaById(id).then((r) => {
        setRecord(r);
        setLoading(false);
      });
    }, [id])
  );

  const handleDelete = () => {
    Alert.alert(
      "Elimina Registrazione",
      `Vuoi eliminare la vergella ${record?.idLotto}? Questa azione non può essere annullata.`,
      [
        { text: "Annulla", style: "cancel" },
        {
          text: "Elimina",
          style: "destructive",
          onPress: async () => {
            if (record) {
              await deleteVergella(record.id);
              router.back();
            }
          },
        },
      ]
    );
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

  const dataConsegna = new Date(record.dataConsegna).toLocaleDateString("it-IT");
  const dataReg = new Date(record.createdAt).toLocaleString("it-IT");

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <IconSymbol name="arrow.left" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{record.idLotto}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{record.tipoVergella}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn} activeOpacity={0.7}>
          <IconSymbol name="trash.fill" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Section title="DATI GENERALI">
          <DataRow label="ID Lotto" value={record.idLotto} />
          <DataRow label="Data Consegna" value={dataConsegna} />
          <DataRow label="Cliente" value={record.cliente} />
          <DataRow label="Fornitore" value={record.fornitore} />
          <DataRow label="Tipo Vergella" value={record.tipoVergella} />
          <DataRow label="Diametro" value={record.diametro} suffix="mm" />
          <DataRow label="N° Colli / Matassoni" value={record.numeroColli} />
        </Section>

        <Section title="DATI PESO">
          <DataRow label="Peso Lordo" value={record.pesoLordo} suffix="kg" />
          <DataRow label="Peso Netto" value={record.pesoNetto} suffix="kg" />
        </Section>

        <Section title="DATI TECNICI">
          <DataRow label="Allungamento" value={record.allungamento} suffix="%" />
          <DataRow label="Carico di Rottura" value={record.caricoRottura} suffix="MPa" />
          <DataRow label="Carico di Snervamento" value={record.caricoSnervamento} suffix="MPa" />
          <DataRow label="Durezza" value={record.durezza} suffix="HB" />
        </Section>

        <Section title="TRACCIABILITÀ E PROPRIETÀ">
          <DataRow label="N° Certificato" value={record.numeroCertificato} />
          <DataRow label="Colata / Heat Number" value={record.colata} />
          <DataRow label="Tempra" value={record.tempra} />
          <DataRow label="IACS" value={record.iacs} suffix="%" />
          <DataRow label="Resistività" value={record.resistivita} suffix="Ω·mm²/m" />
          <DataRow label="Carico Meccanico" value={record.caricoMeccanico} suffix="MPa" />
        </Section>

        {record.note ? (
          <Section title="NOTE">
            <View style={[styles.dataRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.dataValue, { color: colors.foreground }]}>{record.note}</Text>
            </View>
          </Section>
        ) : null}

        <View style={[styles.metaBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.metaText, { color: colors.muted }]}>Registrato il {dataReg}</Text>
        </View>

        {/* Action buttons */}
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push({ pathname: "/etichetta", params: { id: record.id } } as never)}
          activeOpacity={0.85}
        >
          <IconSymbol name="printer.fill" size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Stampa Etichetta</Text>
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
  deleteBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#fff" },
  badge: {
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  content: { padding: 16 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: "700", letterSpacing: 1, marginBottom: 8 },
  sectionBody: { borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  dataRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  dataLabel: { fontSize: 13, flex: 1 },
  dataValue: { fontSize: 14, fontWeight: "500", flex: 1, textAlign: "right" },
  metaBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  metaText: { fontSize: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
