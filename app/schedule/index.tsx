import { router } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAppState } from "../AppStateContext";
import { getRecommendationForZone } from "../irrigation";

function formatDate(dateISO: string) {
  try {
    return new Date(dateISO).toLocaleDateString();
  } catch {
    return "—";
  }
}

function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
    >
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export default function ScheduleScreen() {
  const { state, isLoaded, logIrrigation } = useAppState();

  const zones = useMemo(() => state.zones, [state.zones]);

  if (!isLoaded) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Irrigation Schedule</Text>
        <Text style={styles.subtitle}>
          Automatically calculated per zone (crop + season + weather rules)
        </Text>
      </View>

      {/* LIST */}
      <ScrollView contentContainerStyle={styles.listContent}>
        {zones.map((zone) => {
          const rec = getRecommendationForZone(zone, state);
          const zoneHistory = state.history
            .filter((e) => e.zoneId === zone.id)
            .slice(0, 3);

          return (
            <View key={zone.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.zoneName}>{zone.name}</Text>
                {zone.crop ? <Chip label="Crop set" /> : <Chip label="No crop" />}
              </View>

              {!rec ? (
                <Text style={styles.muted}>
                  Crop not set — cannot calculate schedule yet.
                </Text>
              ) : (
                <>
                  <View style={styles.chipRow}>
                    <Chip label={`Crop: ${rec.cropName}`} />
                    <Chip label={`Water: ${rec.amountMm} mm`} />
                    <Chip label={`Every ${rec.intervalDays} days`} />
                    <Chip label={`Next: ${formatDate(rec.nextIrrigationISO)}`} />
                  </View>

                  <Text style={styles.reason} numberOfLines={3}>
                    Reason: {rec.reason}
                  </Text>

                  <PrimaryButton
                    label={`Log irrigation (${rec.amountMm} mm)`}
                    onPress={() => logIrrigation(zone.id, rec.amountMm, "auto")}
                  />
                </>
              )}

              {/* HISTORY */}
              <View style={styles.historyWrap}>
                <Text style={styles.historyTitle}>Recent irrigations</Text>

                {zoneHistory.length === 0 ? (
                  <Text style={styles.muted}>No irrigations logged yet.</Text>
                ) : (
                  zoneHistory.map((e) => (
                    <View key={e.id} style={styles.historyRow}>
                      <Text style={styles.historyText}>
                        {formatDate(e.dateISO)} • {e.amountMm} mm • {e.source}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <SecondaryButton
          label="Edit schedule"
          onPress={() => router.push("/schedule/edit")}
        />

        <SecondaryButton
          label="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.push("/"))}
        />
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
    fontWeight: "600",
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
    lineHeight: 18,
  },

  listContent: {
    gap: 14,
    paddingBottom: 90,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAECF0",
    padding: 14,
    gap: 12,

    // subtle shadow that works on iOS + Android
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  zoneName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#101828",
    flex: 1,
  },

  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#EEF4FF",
    alignSelf: "flex-start",
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3538CD",
  },

  muted: {
    color: "#667085",
    fontSize: 14,
  },

  reason: {
    color: "#475467",
    fontSize: 13,
    lineHeight: 18,
  },

  primaryButton: {
    backgroundColor: "#1B7F5A",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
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
    fontWeight: "800",
    fontSize: 14,
  },

  pressed: {
    opacity: 0.85,
  },

  historyWrap: {
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F2F4F7",
  },
  historyTitle: {
    fontWeight: "800",
    color: "#101828",
  },
  historyRow: {
    paddingVertical: 2,
  },
  historyText: {
    color: "#475467",
    fontSize: 13,
  },

  bottomBar: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 18,
    flexDirection: "row",
    gap: 10,
  },
});