import { View, Text, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";
import { useAppState } from "./AppStateContext";
import { getNextIrrigationOverall, getRecommendationForZone } from "./irrigation";
import { COLORS, SPACING, SHADOW } from "./ui";
import { CROP_CATALOG } from "./state";

function Card({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: SPACING.radius,
        padding: SPACING.cardPad,
        ...SHADOW,
      }}
    >
      {children}
    </View>
  );
}

function PrimaryButton({ title, to }: { title: string; to: string }) {
  return (
    <Pressable
      onPress={() => router.push(to)}
      style={{
        borderRadius: SPACING.radiusSm,
        backgroundColor: COLORS.accent,
        paddingVertical: 12,
        paddingHorizontal: 14,
        alignItems: "center",
      }}
    >
      <Text style={{ color: "#fff", fontWeight: "900", fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

function GhostButton({ title, to }: { title: string; to: string }) {
  return (
    <Pressable
      onPress={() => router.push(to)}
      style={{
        borderRadius: SPACING.radiusSm,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        paddingVertical: 12,
        paddingHorizontal: 14,
        alignItems: "center",
      }}
    >
      <Text style={{ color: COLORS.text, fontWeight: "900", fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        borderRadius: SPACING.radiusSm,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        padding: 12,
      }}
    >
      <Text style={{ color: COLORS.muted, fontWeight: "800" }}>{label}</Text>
      <Text style={{ color: COLORS.text, fontWeight: "900", fontSize: 18, marginTop: 6 }}>
        {value}
      </Text>
    </View>
  );
}

function SectionTitle({ title, right }: { title: string; right?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
      <Text style={{ color: COLORS.text, fontWeight: "900", fontSize: 18 }}>{title}</Text>
      {right ? <Text style={{ color: COLORS.muted, fontWeight: "800" }}>{right}</Text> : null}
    </View>
  );
}

export default function Home() {
  const { state, isLoaded } = useAppState();

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: COLORS.text }}>Loading…</Text>
      </View>
    );
  }

  const zonesTotal = state.zones.length;
  const zonesMissingCrop = state.zones.filter((z) => !z.crop).length;
  const nextOverall = getNextIrrigationOverall(state);

  const previewZones = state.zones.slice(0, 2);

  const today = new Date();
  const dateLabel = today.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: SPACING.screenPad, gap: 16, paddingBottom: 28 }}>
        {/* HEADER (editorial style) */}
        <View style={{ gap: 8 }}>
          <Text style={{ color: COLORS.muted, fontWeight: "800" }}>{dateLabel}</Text>

          <Text style={{ color: COLORS.text, fontSize: 34, fontWeight: "900", letterSpacing: -0.5 }}>
            Irrigation Studio
          </Text>

          <Text style={{ color: COLORS.muted, lineHeight: 20 }}>
            Location: <Text style={{ color: COLORS.text, fontWeight: "900" }}>{state.settings.locationName}</Text>
            {"  "}•{"  "}
            Zones: <Text style={{ color: COLORS.text, fontWeight: "900" }}>{zonesTotal}</Text>
          </Text>

          {/* Accent strip (agricultural cue without being childish) */}
          <View
            style={{
              height: 6,
              borderRadius: 999,
              backgroundColor: COLORS.accentSoft,
              overflow: "hidden",
              marginTop: 6,
            }}
          >
            <View style={{ width: "42%", height: "100%", backgroundColor: COLORS.accent }} />
          </View>
        </View>

        {/* KPI row */}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <MiniStat label="Zones missing crop" value={String(zonesMissingCrop)} />
          <MiniStat
            label="Next irrigation"
            value={nextOverall ? `${nextOverall.intervalDays} days` : "—"}
          />
        </View>

        {/* PRIMARY FEATURE CARD: “Next action” */}
        <Card>
          <View style={{ gap: 10 }}>
            <SectionTitle title="Next action" right="Adaptive plan" />

            {nextOverall ? (
              <>
                <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: "900" }}>
                  Irrigate {nextOverall.cropName}
                </Text>

                <Text style={{ color: COLORS.muted, lineHeight: 20 }}>
                  Recommended:{" "}
                  <Text style={{ color: COLORS.text, fontWeight: "900" }}>{nextOverall.amountMm}mm</Text>
                  {"  "}•{"  "}
                  Interval:{" "}
                  <Text style={{ color: COLORS.text, fontWeight: "900" }}>{nextOverall.intervalDays} days</Text>
                </Text>

                <View style={{ flexDirection: "row", gap: 10, marginTop: 6 }}>
                  <PrimaryButton title="Open schedule" to="/schedule" />
                  <GhostButton title="Manage zones" to="/map" />
                </View>
              </>
            ) : (
              <>
                <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: "900" }}>
                  No plan yet
                </Text>
                <Text style={{ color: COLORS.muted, lineHeight: 20 }}>
                  Assign crops to zones to generate recommendations.
                </Text>

                <View style={{ flexDirection: "row", gap: 10, marginTop: 6 }}>
                  <PrimaryButton title="Set crops" to="/map" />
                  <GhostButton title="Crop list" to="/crops" />
                </View>
              </>
            )}
          </View>
        </Card>

        {/* ZONES PREVIEW: two-column “editorial cards” */}
        <View style={{ gap: 10 }}>
          <SectionTitle title="Zones preview" right={zonesTotal > 2 ? `Showing 2 of ${zonesTotal}` : undefined} />

          <View style={{ flexDirection: "row", gap: 12 }}>
            {previewZones.length === 0 ? (
              <View style={{ flex: 1 }}>
                <Card>
                  <Text style={{ color: COLORS.text, fontWeight: "900" }}>No zones</Text>
                  <Text style={{ color: COLORS.muted, marginTop: 6 }}>
                    Create zones in Map/Zones.
                  </Text>
                  <View style={{ marginTop: 12 }}>
                    <PrimaryButton title="Open Map/Zones" to="/map" />
                  </View>
                </Card>
              </View>
            ) : (
              previewZones.map((z) => {
                const cropLabel = z.crop ? CROP_CATALOG[z.crop].name : "Not set";
                const rec = getRecommendationForZone(z, state);

                return (
                  <View key={z.id} style={{ flex: 1 }}>
                    <Card>
                      <View style={{ gap: 8 }}>
                        <Text style={{ color: COLORS.text, fontWeight: "900", fontSize: 16 }}>
                          {z.name}
                        </Text>

                        <Text style={{ color: COLORS.muted }}>
                          Area: <Text style={{ color: COLORS.text, fontWeight: "900" }}>{z.areaHa} ha</Text>
                        </Text>

                        <Text style={{ color: COLORS.muted }}>
                          Crop: <Text style={{ color: COLORS.text, fontWeight: "900" }}>{cropLabel}</Text>
                        </Text>

                        <View
                          style={{
                            marginTop: 6,
                            padding: 10,
                            borderRadius: SPACING.radiusSm,
                            backgroundColor: COLORS.accentSoft,
                            borderWidth: 1,
                            borderColor: COLORS.border,
                          }}
                        >
                          {rec ? (
                            <Text style={{ color: COLORS.text, fontWeight: "900" }}>
                              {rec.amountMm}mm{" "}
                              <Text style={{ color: COLORS.muted, fontWeight: "800" }}>
                                every {rec.intervalDays} days
                              </Text>
                            </Text>
                          ) : (
                            <Text style={{ color: COLORS.muted, fontWeight: "800" }}>
                              Set crop to calculate
                            </Text>
                          )}
                        </View>

                        <Pressable onPress={() => router.push("/map")}>
                          <Text style={{ color: COLORS.accent2, fontWeight: "900", marginTop: 6 }}>
                            Edit in zones →
                          </Text>
                        </Pressable>
                      </View>
                    </Card>
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* NAV: more interesting than a list, less template-y than “emoji grid” */}
        <Card>
          <View style={{ gap: 12 }}>
            <SectionTitle title="Navigate" right="Tools" />

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={() => router.push("/map")}
                style={{
                  flex: 1,
                  borderRadius: SPACING.radiusSm,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  padding: 12,
                  backgroundColor: COLORS.surface,
                }}
              >
                <Text style={{ color: COLORS.text, fontWeight: "900" }}>Map / Zones</Text>
                <Text style={{ color: COLORS.muted, marginTop: 4 }}>Design zones & crops</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/schedule")}
                style={{
                  flex: 1,
                  borderRadius: SPACING.radiusSm,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  padding: 12,
                  backgroundColor: COLORS.surface,
                }}
              >
                <Text style={{ color: COLORS.text, fontWeight: "900" }}>Schedule</Text>
                <Text style={{ color: COLORS.muted, marginTop: 4 }}>Plan & history</Text>
              </Pressable>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={() => router.push("/crops")}
                style={{
                  flex: 1,
                  borderRadius: SPACING.radiusSm,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  padding: 12,
                  backgroundColor: COLORS.surface,
                }}
              >
                <Text style={{ color: COLORS.text, fontWeight: "900" }}>Crops</Text>
                <Text style={{ color: COLORS.muted, marginTop: 4 }}>Catalog & enable</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/settings")}
                style={{
                  flex: 1,
                  borderRadius: SPACING.radiusSm,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  padding: 12,
                  backgroundColor: COLORS.surface,
                }}
              >
                <Text style={{ color: COLORS.text, fontWeight: "900" }}>Settings</Text>
                <Text style={{ color: COLORS.muted, marginTop: 4 }}>Units & location</Text>
              </Pressable>
            </View>
          </View>
        </Card>

        <Text style={{ color: COLORS.muted, opacity: 0.85 }}>
          Tip: keep zones + crops accurate — the schedule adapts automatically.
        </Text>
      </ScrollView>
    </View>
  );
}
