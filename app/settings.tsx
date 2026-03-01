import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useAppState } from "./AppStateContext";

function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

function Row({ label, right }: { label: string; right: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>{right}</View>
    </View>
  );
}

function SegButton({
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
        styles.segButton,
        selected ? styles.segSelected : styles.segUnselected,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.segText, selected && styles.segTextSelected]}>{label}</Text>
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

export default function Settings() {
  const { state, isLoaded } = useAppState();

  // These are LOCAL UI values for now.
  // Next step: we’ll wire them to AppStateContext with updateSettings().
  const [locationName, setLocationName] = useState(state.settings?.locationName ?? "Farm");
  const [areaUnit, setAreaUnit] = useState<"ha" | "ac">("ha");
  const [season, setSeason] = useState<"Spring" | "Summer" | "Autumn" | "Winter">("Summer");

  const canSave = useMemo(() => locationName.trim().length >= 2, [locationName]);

  if (!isLoaded) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  const onSave = () => {
    if (!canSave) {
      Alert.alert("Invalid location", "Location name must be at least 2 characters.");
      return;
    }

    // TEMP: no persistence yet (we’ll add updateSettings in AppStateContext next)
    Alert.alert(
      "Saved (UI only)",
      "Next step: we’ll connect this to AppStateContext so it persists.",
    );
  };

  const onReset = () => {
    Alert.alert(
      "Reset app data?",
      "This would clear zones, overrides and irrigation history. (We can implement this next.)",
      [{ text: "Cancel", style: "cancel" }, { text: "OK" }]
    );
  };

  const onBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>
            Customize location, units, and planning preferences.
          </Text>
        </View>

        {/* FARM / LOCATION */}
        <Card>
          <Text style={styles.cardTitle}>Farm profile</Text>

          <Text style={styles.inputLabel}>Location name</Text>
          <TextInput
            value={locationName}
            onChangeText={setLocationName}
            placeholder="e.g., Timisoara Farm"
            style={styles.input}
          />
          <Text style={styles.hint}>Used for the dashboard and weather context.</Text>
        </Card>

        {/* UNITS */}
        <Card>
          <Text style={styles.cardTitle}>Units</Text>

          <Row
            label="Area unit"
            right={
              <View style={styles.segRow}>
                <SegButton label="Hectares" selected={areaUnit === "ha"} onPress={() => setAreaUnit("ha")} />
                <SegButton label="Acres" selected={areaUnit === "ac"} onPress={() => setAreaUnit("ac")} />
              </View>
            }
          />
          <Text style={styles.hint}>Zones are currently stored in hectares; we can add conversion for display.</Text>
        </Card>

        {/* SEASON */}
        <Card>
          <Text style={styles.cardTitle}>Season</Text>

          <Text style={styles.hint}>
            This can slightly adjust irrigation (e.g., summer = more water). Great for IA explanation.
          </Text>

          <View style={styles.segGrid}>
            {(["Spring", "Summer", "Autumn", "Winter"] as const).map((s) => (
              <SegButton key={s} label={s} selected={season === s} onPress={() => setSeason(s)} />
            ))}
          </View>
        </Card>

        {/* ACTIONS */}
        <Card>
          <Text style={styles.cardTitle}>Actions</Text>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <SecondaryButton label="Reset data" onPress={onReset} />
            <PrimaryButton label="Save" onPress={onSave} />
          </View>

          <View style={{ marginTop: 10 }}>
            <SecondaryButton label="Back" onPress={onBack} />
          </View>
        </Card>

        <Text style={styles.footerTip}>
          Tip: Settings are a good place to show usability + validation in your IA.
        </Text>

        <View style={{ height: 18 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F7F8FA" },
  content: { padding: 18, gap: 14 },

  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F7F8FA" },
  loadingText: { fontSize: 16, fontWeight: "700", color: "#101828" },

  header: { gap: 6 },
  title: { fontSize: 28, fontWeight: "900", color: "#101828" },
  subtitle: { color: "#667085", lineHeight: 20 },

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
  cardTitle: { fontSize: 16, fontWeight: "900", color: "#101828" },

  inputLabel: { fontWeight: "900", color: "#101828" },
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
  hint: { color: "#667085", fontSize: 12, lineHeight: 16 },

  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  rowLabel: { fontWeight: "900", color: "#101828" },
  rowRight: { flexShrink: 1 },

  segRow: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" },
  segGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

  segButton: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1 },
  segSelected: { backgroundColor: "#ECFDF3", borderColor: "#ABEFC6" },
  segUnselected: { backgroundColor: "#FFFFFF", borderColor: "#EAECF0" },
  segText: { fontWeight: "800", color: "#344054" },
  segTextSelected: { color: "#067647" },

  primaryButton: {
    flex: 1,
    backgroundColor: "#1B7F5A",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "900" },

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
  secondaryButtonText: { color: "#101828", fontWeight: "900" },

  pressed: { opacity: 0.85 },

  footerTip: { color: "#667085", lineHeight: 18, marginTop: 2 },
});