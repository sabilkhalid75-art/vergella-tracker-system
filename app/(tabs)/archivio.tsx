import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { getAllVergelle, deleteVergella, VirgellaRecord, TipoVergella } from "@/lib/vergella-storage";
import { IconSymbol } from "@/components/ui/icon-symbol";

const TIPI: (TipoVergella | "Tutti")[] = ["Tutti", "6060", "6063", "6082", "6101", "1050", "1350", "3003", "Altro"];

function TypeBadge({ tipo }: { tipo: string }) {
  const colors = useColors();
  return (
    <View style={[styles.badge, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
      <Text style={[styles.badgeText, { color: colors.primary }]}>{tipo}</Text>
    </View>
  );
}

function VirgellaCard({ item, onPress, onDelete }: { item: VirgellaRecord; onPress: () => void; onDelete: () => void }) {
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
        <View style={styles.cardHeaderRight}>
          <TypeBadge tipo={item.tipoVergella} />
          <TouchableOpacity onPress={onDelete} style={styles.deleteBtn} activeOpacity={0.7}>
            <IconSymbol name="trash.fill" size={16} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.cardRow}>
        <IconSymbol name="building.2.fill" size={13} color={colors.muted} />
        <Text style={[styles.cardMeta, { color: colors.muted }]}> {item.fornitore || "—"}</Text>
        <Text style={[styles.sep, { color: colors.border }]}>  |  </Text>
        <IconSymbol name="calendar" size={13} color={colors.muted} />
        <Text style={[styles.cardMeta, { color: colors.muted }]}> {data}</Text>
        {item.pesoNetto ? (
          <>
            <Text style={[styles.sep, { color: colors.border }]}>  |  </Text>
            <IconSymbol name="scalemass.fill" size={13} color={colors.muted} />
            <Text style={[styles.cardMeta, { color: colors.muted }]}> {item.pesoNetto} kg</Text>
          </>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export default function ArchivioScreen() {
  const colors = useColors();
  const router = useRouter();
  const [records, setRecords] = useState<VirgellaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<string>("Tutti");

  const loadData = useCallback(() => {
    setLoading(true);
    getAllVergelle().then((data) => {
      setRecords(data);
      setLoading(false);
    });
  }, []);

  useFocusEffect(loadData);

  const filtered = records.filter((r) => {
    const matchTipo = filtroTipo === "Tutti" || r.tipoVergella === filtroTipo;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      r.idLotto.toLowerCase().includes(q) ||
      r.fornitore.toLowerCase().includes(q) ||
      r.tipoVergella.toLowerCase().includes(q) ||
      r.numeroCertificato.toLowerCase().includes(q) ||
      r.colata.toLowerCase().includes(q);
    return matchTipo && matchSearch;
  });

  const handleDelete = (item: VirgellaRecord) => {
    Alert.alert(
      "Elimina",
      `Eliminare ${item.idLotto}?`,
      [
        { text: "Annulla", style: "cancel" },
        {
          text: "Elimina",
          style: "destructive",
          onPress: async () => {
            await deleteVergella(item.id);
            loadData();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Archivio Vergelle</Text>
        <Text style={[styles.headerCount, { color: "rgba(255,255,255,0.8)" }]}>
          {filtered.length} record{filtered.length !== 1 ? "" : ""}
        </Text>
      </View>

      {/* Search */}
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <IconSymbol name="magnifyingglass" size={18} color={colors.muted} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Cerca per ID, fornitore, certificato..."
          placeholderTextColor={colors.muted}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
            <IconSymbol name="xmark.circle.fill" size={18} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filtri tipo */}
      <FlatList
        horizontal
        data={TIPI}
        keyExtractor={(t) => t}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
        style={[styles.filtersContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.filterChip,
              { borderColor: colors.border },
              filtroTipo === item && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
            onPress={() => setFiltroTipo(item)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterChipText, { color: filtroTipo === item ? "#fff" : colors.muted }]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <IconSymbol name="archivebox.fill" size={48} color={colors.border} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                {search || filtroTipo !== "Tutti" ? "Nessun risultato" : "Archivio vuoto"}
              </Text>
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                {search || filtroTipo !== "Tutti"
                  ? "Prova a modificare i filtri di ricerca."
                  : "Aggiungi la prima vergella dalla schermata Home."}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <VirgellaCard
              item={item}
              onPress={() => router.push({ pathname: "/dettaglio", params: { id: item.id } } as never)}
              onDelete={() => handleDelete(item)}
            />
          )}
          ListFooterComponent={<View style={{ height: 20 }} />}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#fff" },
  headerCount: { fontSize: 14 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 0.5,
  },
  searchInput: { flex: 1, fontSize: 15, lineHeight: 20 },
  filtersContainer: { borderBottomWidth: 0.5, flexGrow: 0 },
  filtersRow: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: { fontSize: 13, fontWeight: "500" },
  listContent: { padding: 16 },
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
  cardHeaderRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardId: { fontSize: 15, fontWeight: "700", letterSpacing: 0.5, flex: 1 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: { fontSize: 12, fontWeight: "600" },
  deleteBtn: { padding: 4 },
  cardRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  cardMeta: { fontSize: 12 },
  sep: { fontSize: 12 },
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontWeight: "600" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 24 },
});
