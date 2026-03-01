import { router } from "expo-router";
import React, { useCallback } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useAppState } from "./AppStateContext";

function ChipButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label} {selected ? "✓" : ""}
      </Text>
    </Pressable>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export default function MapZones() {
  const { state, isLoaded, addZone, setZoneCrop, deleteZone } = useAppState();

  const onEditZone = useCallback((zoneId: string) => {
    router.push({ pathname: "/zone/edit", params: { zoneId } });
  }, []);

  if (!isLoaded) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Map / Zones</Text>
        <Text style={styles.subtitle}>Manage zones, assign crops, and edit details</Text>
      </View>

      <FlatList
        data={state.zones}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No zones yet</Text>
            <Text style={styles.emptyText}>
              Add your first zone to start assigning crops and generating schedules.
            </Text>
          </View>
        }
        renderItem={({ item: z }) => {
          return (
            <View style={styles.card}>
              {/* TOP ROW */}
              <View style={styles.cardTopRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.zoneName}>{z.name}</Text>

                  <Text style={styles.meta}>
                    Area: <Text style={styles.metaStrong}>{z.areaHa} ha</Text>
                  </Text>

                  <Text style={styles.meta}>
                    Crop: <Text style={styles.metaStrong}>{z.crop ?? "Not set"}</Text>
                  </Text>
                </View>

                <View style={styles.actionsCol}>
                  <Pressable
                    onPress={() => onEditZone(z.id)}
                    style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.smallButtonText}>Edit</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => deleteZone(z.id)}
                    style={({ pressed }) => [styles.smallButtonDanger, pressed && styles.pressed]}
                  >
                    <Text style={styles.smallButtonDangerText}>Delete</Text>
                  </Pressable>
                </View>
              </View>

              {/* CROP SELECT */}
              <Text style={styles.sectionLabel}>Assign crop</Text>

              <View style={styles.chipRow}>
                {state.enabledCrops.map((cropId) => {
                  const selected = z.crop === cropId;
                  return (
                    <ChipButton
                      key={cropId}
                      label={cropId}
                      selected={selected}
                      onPress={() => setZoneCrop(z.id, cropId)}
                    />
                  );
                })}
                <ChipButton label="Clear" onPress={() => setZoneCrop(z.id, null)} />
              </View>
            </View>
          );
        }}
      />

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <PrimaryButton label="+ Zone" onPress={() => addZone(`Zone ${state.zones.length + 1}`, 1.0)} />
        <SecondaryButton label="Back" onPress={() => (router.canGoBack() ? router.back() : router.push("/"))} />
        <SecondaryButton label="Dashboard" onPress={() => router.push("/")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F8FA",
    paddingHorizontal: 18,
    paddingTop: 18,
  },

  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7F8FA",
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#101828",
  },

  header: {
    gap: 6,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: "#101828",
  },
  subtitle: {
    fontSize: 14,
    color: "#667085",
  },

  listContent: {
    gap: 14,
    paddingBottom: 96,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAECF0",
    padding: 14,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  cardTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },

  actionsCol: {
    gap: 8,
    alignItems: "flex-end",
  },

  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAECF0",
    backgroundColor: "#FFFFFF",
  },
  smallButtonText: {
    fontWeight: "900",
    color: "#101828",
  },

  smallButtonDanger: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FEE4E2",
    backgroundColor: "#FFFFFF",
  },
  smallButtonDangerText: {
    fontWeight: "900",
    color: "#D92D20",
  },

  zoneName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#101828",
    marginBottom: 4,
  },

  meta: {
    color: "#667085",
    lineHeight: 20,
  },
  metaStrong: {
    color: "#101828",
    fontWeight: "900",
  },

  sectionLabel: {
    fontWeight: "900",
    color: "#101828",
  },

  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  chipSelected: {
    backgroundColor: "#ECFDF3",
    borderColor: "#ABEFC6",
  },
  chipUnselected: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EAECF0",
  },
  chipText: {
    fontWeight: "800",
    fontSize: 12,
    color: "#344054",
  },
  chipTextSelected: {
    color: "#067647",
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAECF0",
    padding: 16,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#101828",
  },
  emptyText: {
    color: "#667085",
    lineHeight: 20,
  },

  bottomBar: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 18,
    flexDirection: "row",
    gap: 10,
  },

  primaryButton: {
    flex: 1,
    backgroundColor: "#1B7F5A",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 14,
  },

  secondaryButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAECF0",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#101828",
    fontWeight: "900",
    fontSize: 14,
  },

  pressed: {
    opacity: 0.85,
  },
});