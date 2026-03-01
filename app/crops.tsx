import { router } from "expo-router";
import React, { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useAppState } from "./AppStateContext";
import { CROP_CATALOG, CropId } from "./state";

function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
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

export default function CropsScreen() {
  const { state, isLoaded, toggleCropEnabled } = useAppState();

  const crops = useMemo(() => Object.values(CROP_CATALOG), []);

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
        <Text style={styles.title}>Crops</Text>
        <Text style={styles.subtitle}>
          Enable the crops you grow. Only enabled crops can be assigned to zones.
        </Text>
      </View>

      {/* LIST */}
      <FlatList
        data={crops}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: crop }) => {
          const enabled = state.enabledCrops.includes(crop.id);

          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cropName}>{crop.name}</Text>
                {enabled ? <Chip label="Enabled" /> : <Chip label="Disabled" />}
              </View>

              <Text style={styles.description}>{crop.description}</Text>

              <View style={styles.scheduleRow}>
                <Chip label={`Every ${crop.baseIntervalDays} days`} />
                <Chip label={`${crop.baseAmountMm} mm`} />
              </View>

              <View style={styles.actionsRow}>
                {enabled ? (
                  <SecondaryButton
                    label="Disable crop"
                    onPress={() => toggleCropEnabled(crop.id as CropId)}
                  />
                ) : (
                  <PrimaryButton
                    label="Enable crop"
                    onPress={() => toggleCropEnabled(crop.id as CropId)}
                  />
                )}
              </View>
            </View>
          );
        }}
      />

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <SecondaryButton
          label="Back"
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/");
            }
          }}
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
    lineHeight: 20,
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
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  cropName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#101828",
    flex: 1,
  },

  description: {
    color: "#475467",
    lineHeight: 20,
  },

  scheduleRow: {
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
    fontWeight: "800",
    color: "#3538CD",
  },

  actionsRow: {
    marginTop: 4,
    flexDirection: "row",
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

  bottomBar: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 18,
  },

  pressed: {
    opacity: 0.85,
  },
});