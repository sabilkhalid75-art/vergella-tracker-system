import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { getAllVergelle, VirgellaRecord } from "@/lib/vergella-storage";
import { IconSymbol } from "@/components/ui/icon-symbol";

function TypeBadge({ tipo }: { tipo: string }) {
  const colors = useColors();
  return (
    <View style={[styles.badge, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
      <Text style={[styles.badgeText, { color: colors.primary }]}>{tipo}</Text>
    </View>
  );
}

function VirgellaCard({ item, onPress }: { item: VirgellaRecord; onPress: () => void }) {
  const colors = useColors();
  const data = new Date(item.dataConsegna).toLocaleDateString("it-IT");
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardId, { color: colors.foreground }]}>{item.idLotto}</Text>
        <TypeBadge tipo={item.tipoVergella} />
      </View>
      <View style={styles.cardRow}>
        <IconSymbol name="building.2.fill" size={14} color={colors.muted} />
        <Text style={[styles.cardMeta, { color: colors.muted }]}> {item.fornitore || "—"}</Text>
        <Text style={[styles.cardMetaSep, { color: colors.border }]}>  |  </Text>
        <IconSymbol name="calendar" size={14} color={colors.muted} />
        <Text style={[styles.cardMeta, { color: colors.muted }]}> {data}</Text>
        <Text style={[styles.cardMetaSep, { color: colors.border }]}>  |  </Text>
        <IconSymbol name="scalemass.fill" size={14} color={colors.muted} />
        <Text style={[styles.cardMeta, { color: colors.muted }]}> {item.pesoNetto ? `${item.pesoNetto} kg` : "—"}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const [records, setRecords] = useState<VirgellaRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      getAllVergelle().then((data) => {
        setRecords(data);
        setLoading(false);
      });
    }, [])
  );

  const recent = records.slice(0, 5);

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.headerTitle}>Vergella Tracker</Text>
          <Text style={styles.headerSub}>Tracciabilità materia prima</Text>
        </View>
        <TouchableOpacity
          style={[styles.fabSmall, { backgroundColor: "rgba(255,255,255,0.2)" }]}
        onPress={() => router.push("/nuova-registrazione" as never)}
        activeOpacity={0.8}
        >
          <IconSymbol name="plus" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={recent}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>{records.length}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Vergelle{"\n"}Registrate</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>
                  {records.length > 0
                    ? `${records.reduce((sum, r) => sum + (parseFloat(r.pesoNetto) || 0), 0).toFixed(0)} kg`
                    : "0 kg"}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Peso Netto{"\n"}Totale</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>
                  {records.length > 0 ? new Date(records[0].dataConsegna).toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit" }) : "—"}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Ultima{"\n"}Consegna</Text>
              </View>
            </View>

            {/* Section title */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Ultime Registrazioni</Text>
              {records.length > 5 && (
                <TouchableOpacity onPress={() => router.push("/(tabs)/archivio" as never)} activeOpacity={0.7}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>Vedi tutto</Text>
                </TouchableOpacity>
              )}
            </View>

            {loading && (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 32 }} />
            )}
            {!loading && records.length === 0 && (
              <View style={styles.emptyState}>
                <IconSymbol name="archivebox.fill" size={48} color={colors.border} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nessuna vergella registrata</Text>
                <Text style={[styles.emptyText, { color: colors.muted }]}>
                  Tocca il pulsante "+" per aggiungere la prima registrazione.
                </Text>
              </View>
            )}
          </>
        }
        renderItem={({ item }) => (
          <VirgellaCard
            item={item}
            onPress={() => router.push({ pathname: "/dettaglio", params: { id: item.id } } as never)}
          />
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/nuova-registrazione" as never)}
          activeOpacity={0.85}
      >
        <IconSymbol name="plus" size={30} color="#fff" />
      </TouchableOpacity>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
  fabSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    textAlign: "center",
    lineHeight: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "500",
  },
  card: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardId: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  cardMeta: {
    fontSize: 12,
  },
  cardMetaSep: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 24,
  },
  fab: {
    position: "absolute",
    bottom: 90,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
