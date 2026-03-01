import { router } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAppState } from "./AppStateContext";
import { getNextIrrigationOverall, getRecommendationForZone } from "./irrigation";
import { CROP_CATALOG } from "./state";
import { COLORS, SHADOW, SPACING } from "./ui";

function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function SectionTitle({ title, right }: { title: string; right?: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {right ? <Text style={styles.sectionRight}>{right}</Text> : null}
    </View>
  );
}

function PrimaryButton({ title, to }: { title: string; to: string }) {
  return (
    <Pressable onPress={() => router.push(to)} style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
      <Text style={styles.primaryBtnText}>{title}</Text>
    </Pressable>
  );
}

function GhostButton({ title, to }: { title: string; to: string }) {
  return (
    <Pressable onPress={() => router.push(to)} style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}>
      <Text style={styles.ghostBtnText}>{title}</Text>
    </Pressable>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniStatLabel}>{label}</Text>
      <Text style={styles.miniStatValue}>{value}</Text>
    </View>
  );
}

function NavTile({
  title,
  subtitle,
  to,
}: {
  title: string;
  subtitle: string;
  to: string;
}) {
  return (
    <Pressable onPress={() => router.push(to)} style={({ pressed }) => [styles.navTile, pressed && styles.pressed]}>
      <Text style={styles.navTitle}>{title}</Text>
      <Text style={styles.navSubtitle}>{subtitle}</Text>
    </Pressable>
  );
}

export default function Home() {
  const { state, isLoaded } = useAppState();

  const zones = useMemo(() => state.zones, [state.zones]);
  const history = useMemo(() => state.history, [state.history]);

  if (!isLoaded) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  const zonesTotal = zones.length;
  const zonesMissingCrop = zones.filter((z) => !z.crop).length;
  const nextOverall = getNextIrrigationOverall(state);
  const previewZones = zones.slice(0, 2);

  const today = new Date();
  const dateLabel = today.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.date}>{dateLabel}</Text>

          <Text style={styles.h1}>Irrigation Studio</Text>

          <Text style={styles.meta}>
            Location:{" "}
            <Text style={styles.metaStrong}>{state.settings.locationName}</Text>
            {"  "}•{"  "}
            Zones: <Text style={styles.metaStrong}>{zonesTotal}</Text>
          </Text>

          {/* Accent strip */}
          <View style={styles.accentStripOuter}>
            <View style={styles.accentStripInner} />
          </View>
        </View>

        {/* KPI ROW */}
        <View style={styles.kpiRow}>
          <MiniStat label="Zones missing crop" value={String(zonesMissingCrop)} />
          <MiniStat
            label="Next irrigation"
            value={nextOverall ? `${nextOverall.intervalDays} days` : "—"}
          />
        </View>

        {/* NEXT ACTION */}
        <Card>
          <View style={styles.cardGap}>
            <SectionTitle title="Next action" right="Adaptive plan" />

            {nextOverall ? (
              <>
                <Text style={styles.nextActionTitle}>
                  Irrigate {nextOverall.cropName}
                </Text>

                <Text style={styles.bodyMuted}>
                  Recommended:{" "}
                  <Text style={styles.bodyStrong}>{nextOverall.amountMm}mm</Text>
                  {"  "}•{"  "}
                  Interval:{" "}
                  <Text style={styles.bodyStrong}>
                    {nextOverall.intervalDays} days
                  </Text>
                </Text>

                <View style={styles.btnRow}>
                  <PrimaryButton title="Open schedule" to="/schedule" />
                  <GhostButton title="Manage zones" to="/map" />
                </View>
              </>
            ) : (
              <>
                <Text style={styles.nextActionTitle}>No plan yet</Text>
                <Text style={styles.bodyMuted}>
                  Assign crops to zones to generate recommendations.
                </Text>

                <View style={styles.btnRow}>
                  <PrimaryButton title="Set crops" to="/map" />
                  <GhostButton title="Crop list" to="/crops" />
                </View>
              </>
            )}
          </View>
        </Card>

        {/* ZONES PREVIEW */}
        <View style={styles.sectionGap}>
          <SectionTitle
            title="Zones preview"
            right={zonesTotal > 2 ? `Showing 2 of ${zonesTotal}` : undefined}
          />

          <View style={styles.previewRow}>
            {previewZones.length === 0 ? (
              <View style={styles.flex1}>
                <Card>
                  <Text style={styles.previewTitle}>No zones</Text>
                  <Text style={styles.bodyMuted}>
                    Create zones in Map/Zones.
                  </Text>
                  <View style={styles.mt12}>
                    <PrimaryButton title="Open Map/Zones" to="/map" />
                  </View>
                </Card>
              </View>
            ) : (
              previewZones.map((z) => {
                const cropLabel = z.crop ? CROP_CATALOG[z.crop].name : "Not set";
                const rec = getRecommendationForZone(z, state);

                return (
                  <View key={z.id} style={styles.flex1}>
                    <Card>
                      <View style={styles.cardGapSm}>
                        <Text style={styles.previewTitle}>{z.name}</Text>

                        <Text style={styles.bodyMuted}>
                          Area:{" "}
                          <Text style={styles.bodyStrong}>{z.areaHa} ha</Text>
                        </Text>

                        <Text style={styles.bodyMuted}>
                          Crop:{" "}
                          <Text style={styles.bodyStrong}>{cropLabel}</Text>
                        </Text>

                        <View style={styles.recoBox}>
                          {rec ? (
                            <Text style={styles.recoText}>
                              {rec.amountMm}mm{" "}
                              <Text style={styles.recoTextMuted}>
                                every {rec.intervalDays} days
                              </Text>
                            </Text>
                          ) : (
                            <Text style={styles.recoTextMuted}>
                              Set crop to calculate
                            </Text>
                          )}
                        </View>

                        <Pressable onPress={() => router.push("/map")} style={({ pressed }) => pressed && styles.pressed}>
                          <Text style={styles.link}>Edit in zones →</Text>
                        </Pressable>
                      </View>
                    </Card>
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* NAVIGATE */}
        <Card>
          <View style={styles.cardGap}>
            <SectionTitle title="Navigate" right="Tools" />

            <View style={styles.navRow}>
              <NavTile title="Map / Zones" subtitle="Design zones & crops" to="/map" />
              <NavTile title="Schedule" subtitle="Plan & history" to="/schedule" />
            </View>

            <View style={styles.navRow}>
              <NavTile title="Crops" subtitle="Catalog & enable" to="/crops" />
              <NavTile title="Settings" subtitle="Units & location" to="/settings" />
            </View>
          </View>
        </Card>

        <Text style={styles.tip}>
          Tip: keep zones + crops accurate — the schedule adapts automatically.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  loadingWrap: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: COLORS.text,
    fontWeight: "700",
  },

  content: {
    padding: SPACING.screenPad,
    gap: 16,
    paddingBottom: 28,
  },

  header: {
    gap: 8,
  },
  date: {
    color: COLORS.muted,
    fontWeight: "800",
  },
  h1: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  meta: {
    color: COLORS.muted,
    lineHeight: 20,
  },
  metaStrong: {
    color: COLORS.text,
    fontWeight: "900",
  },

  accentStripOuter: {
    height: 6,
    borderRadius: 999,
    backgroundColor: COLORS.accentSoft,
    overflow: "hidden",
    marginTop: 6,
  },
  accentStripInner: {
    width: "42%",
    height: "100%",
    backgroundColor: COLORS.accent,
  },

  kpiRow: {
    flexDirection: "row",
    gap: 12,
  },

  miniStat: {
    flex: 1,
    borderRadius: SPACING.radiusSm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    padding: 12,
  },
  miniStatLabel: {
    color: COLORS.muted,
    fontWeight: "800",
  },
  miniStatValue: {
    color: COLORS.text,
    fontWeight: "900",
    fontSize: 18,
    marginTop: 6,
  },

  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SPACING.radius,
    padding: SPACING.cardPad,
    ...SHADOW,
  },

  cardGap: {
    gap: 12,
  },
  cardGapSm: {
    gap: 8,
  },

  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  sectionTitle: {
    color: COLORS.text,
    fontWeight: "900",
    fontSize: 18,
  },
  sectionRight: {
    color: COLORS.muted,
    fontWeight: "800",
  },

  nextActionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "900",
  },
  bodyMuted: {
    color: COLORS.muted,
    lineHeight: 20,
  },
  bodyStrong: {
    color: COLORS.text,
    fontWeight: "900",
  },

  btnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },

  primaryBtn: {
    flex: 1,
    borderRadius: SPACING.radiusSm,
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 15,
  },

  ghostBtn: {
    flex: 1,
    borderRadius: SPACING.radiusSm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  ghostBtnText: {
    color: COLORS.text,
    fontWeight: "900",
    fontSize: 15,
  },

  sectionGap: {
    gap: 10,
  },

  previewRow: {
    flexDirection: "row",
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  previewTitle: {
    color: COLORS.text,
    fontWeight: "900",
    fontSize: 16,
  },
  mt12: {
    marginTop: 12,
  },

  recoBox: {
    marginTop: 6,
    padding: 10,
    borderRadius: SPACING.radiusSm,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recoText: {
    color: COLORS.text,
    fontWeight: "900",
  },
  recoTextMuted: {
    color: COLORS.muted,
    fontWeight: "800",
  },

  link: {
    color: COLORS.accent2,
    fontWeight: "900",
    marginTop: 6,
  },

  navRow: {
    flexDirection: "row",
    gap: 10,
  },
  navTile: {
    flex: 1,
    borderRadius: SPACING.radiusSm,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    backgroundColor: COLORS.surface,
  },
  navTitle: {
    color: COLORS.text,
    fontWeight: "900",
  },
  navSubtitle: {
    color: COLORS.muted,
    marginTop: 4,
  },

  tip: {
    color: COLORS.muted,
    opacity: 0.85,
  },

  pressed: {
    opacity: 0.85,
  },
});