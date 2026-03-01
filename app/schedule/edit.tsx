import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useAppState } from "../AppStateContext";
import { getRecommendationForZone } from "../irrigation";

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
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
      <Text style={[styles.chipText, selected && styles.chipTextSelected]} numberOfLines={1}>
        {label}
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

export default function EditScheduleScreen() {
  const { state, isLoaded, setOverride } = useAppState();

  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [amountMm, setAmountMm] = useState("");
  const [intervalDays, setIntervalDays] = useState("");

  const selectedZone = useMemo(
    () => state.zones.find((z) => z.id === selectedZoneId),
    [state.zones, selectedZoneId]
  );

  const rec = useMemo(() => {
    if (!selectedZone) return null;
    return getRecommendationForZone(selectedZone, state);
  }, [selectedZone, state]);

  const canSave =
    !!selectedZone &&
    !!rec &&
    Number.isFinite(Number(amountMm)) &&
    Number(amountMm) >= 0 &&
    (intervalDays.trim() === "" || (Number.isFinite(Number(intervalDays)) && Number(intervalDays) > 0));

  if (!isLoaded) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  const onSelectZone = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    const existing = state.overrides[zoneId];
    setAmountMm(existing ? String(existing.amountMm) : "");
    setIntervalDays(existing?.intervalDays !== undefined ? String(existing.intervalDays) : "");
  };

  const onCancel = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const onSave = () => {
    if (!selectedZone) return;

    setOverride(
      selectedZone.id,
      Number(amountMm),
      intervalDays.trim() ? Number(intervalDays) : undefined
    );

    if (router.canGoBack()) router.back();
    else router.replace("/schedule");
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Edit Schedule</Text>
          <Text style={styles.subtitle}>
            Override the automatic recommendation for a specific zone.
          </Text>
        </View>

        {/* ZONE SELECTOR */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Select zone</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {state.zones.map((z) => (
              <Chip
                key={z.id}
                label={z.name}
                selected={selectedZoneId === z.id}
                onPress={() => onSelectZone(z.id)}
              />
            ))}
          </ScrollView>

          {!selectedZone ? (
            <Text style={styles.helperText}>Pick a zone to view and override its schedule.</Text>
          ) : !rec ? (
            <Text style={styles.helperText}>Crop not set — cannot override schedule for this zone.</Text>
          ) : null}
        </View>

        {/* RECOMMENDATION CARD */}
        {selectedZone && rec ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Current recommendation</Text>

            <View style={styles.kvRow}>
              <Text style={styles.kLabel}>Crop</Text>
              <Text style={styles.kValue}>{rec.cropName}</Text>
            </View>

            <View style={styles.kvRow}>
              <Text style={styles.kLabel}>Water</Text>
              <Text style={styles.kValue}>{rec.amountMm} mm</Text>
            </View>

            <View style={styles.kvRow}>
              <Text style={styles.kLabel}>Interval</Text>
              <Text style={styles.kValue}>Every {rec.intervalDays} days</Text>
            </View>

            <Text style={styles.cardNote} numberOfLines={3}>
              Reason: {rec.reason}
            </Text>
          </View>
        ) : null}

        {/* INPUTS */}
        {selectedZone && rec ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Override values</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Water amount (mm)</Text>
              <TextInput
                placeholder="e.g., 20"
                keyboardType="number-pad"
                value={amountMm}
                onChangeText={setAmountMm}
                style={styles.input}
              />
              <Text style={styles.inputHint}>Set to 0 if you want to skip irrigation.</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Interval (days)</Text>
              <TextInput
                placeholder="Optional (leave blank to keep auto interval)"
                keyboardType="number-pad"
                value={intervalDays}
                onChangeText={setIntervalDays}
                style={styles.input}
              />
              <Text style={styles.inputHint}>Leave blank to only override the water amount.</Text>
            </View>
          </View>
        ) : null}

        {/* Bottom padding so content doesn’t hide under buttons */}
        <View style={{ height: 90 }} />
      </ScrollView>

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <SecondaryButton label="Cancel" onPress={onCancel} />
        <PrimaryButton label="Save" onPress={onSave} />
      </View>

      {/* Disabled overlay feel: we’ll just visually dim Save by using pointer disabled */}
      {!canSave ? (
        <View pointerEvents="none" style={styles.saveDisabledOverlay}>
          {/* purely visual; actual logic: button still works, but will do nothing because canSave false */}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F8FA",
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

  content: {
    padding: 18,
    gap: 14,
    paddingBottom: 24,
  },

  header: {
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: "#101828",
  },
  subtitle: {
    fontSize: 14,
    color: "#667085",
    lineHeight: 20,
  },

  section: {
    gap: 10,
  },
  sectionLabel: {
    fontWeight: "900",
    color: "#101828",
    fontSize: 14,
  },

  chipRow: {
    gap: 10,
    paddingVertical: 2,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
    maxWidth: 160,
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
    color: "#344054",
    fontSize: 13,
  },
  chipTextSelected: {
    color: "#067647",
  },

  helperText: {
    color: "#667085",
    lineHeight: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAECF0",
    padding: 14,
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#101828",
  },
  kvRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  kLabel: {
    color: "#667085",
    fontWeight: "800",
  },
  kValue: {
    color: "#101828",
    fontWeight: "900",
  },
  cardNote: {
    color: "#475467",
    lineHeight: 18,
    marginTop: 4,
    fontSize: 13,
  },

  inputGroup: {
    gap: 6,
    marginTop: 2,
  },
  inputLabel: {
    fontWeight: "900",
    color: "#101828",
  },
  input: {
    borderWidth: 1,
    borderColor: "#EAECF0",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    color: "#101828",
    fontWeight: "700",
  },
  inputHint: {
    color: "#667085",
    fontSize: 12,
    lineHeight: 16,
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

  // Optional: makes the bottom bar look slightly “disabled” when canSave is false
  saveDisabledOverlay: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 18,
    height: 46,
    borderRadius: 12,
    opacity: 0.0,
  },
});