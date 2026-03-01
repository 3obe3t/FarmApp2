import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAppState } from "../AppStateContext";

export default function EditZoneScreen() {
  const { zoneId } = useLocalSearchParams<{ zoneId: string }>();
  const { state, updateZoneDetails } = useAppState();

  const zone = useMemo(() => state.zones.find((z) => z.id === zoneId), [state.zones, zoneId]);

  const [name, setName] = useState(zone?.name ?? "");
  const [areaHa, setAreaHa] = useState(String(zone?.areaHa ?? ""));

  if (!zone) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Zone not found</Text>
        <Text style={styles.subtitle}>Go back and try again.</Text>

        <Pressable onPress={() => router.back()} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  const save = () => {
    const areaNum = Number(areaHa);

    if (!name.trim()) {
      Alert.alert("Invalid name", "Please enter a zone name.");
      return;
    }
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      Alert.alert("Invalid area", "Area must be a number greater than 0.");
      return;
    }

    updateZoneDetails(zone.id, { name: name.trim(), areaHa: areaNum });
    router.back();
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Edit zone</Text>
      <Text style={styles.subtitle}>Update zone name and area (hectares).</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Zone name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g., North Field"
          style={styles.input}
        />

        <Text style={[styles.label, { marginTop: 12 }]}>Area (ha)</Text>
        <TextInput
          value={areaHa}
          onChangeText={setAreaHa}
          placeholder="e.g., 1.5"
          keyboardType="decimal-pad"
          style={styles.input}
        />
      </View>

      <View style={styles.bottomRow}>
        <Pressable onPress={() => router.back()} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </Pressable>

        <Pressable onPress={save} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F8FA",
    padding: 18,
    gap: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#101828",
  },
  subtitle: {
    color: "#667085",
    lineHeight: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAECF0",
    padding: 14,
  },
  label: {
    fontWeight: "900",
    color: "#101828",
    marginBottom: 6,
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
  bottomRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: "auto",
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
  },
});