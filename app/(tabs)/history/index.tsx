import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Colors,
  Fonts,
  FontSizes,
  LogoSizes,
  Spacing,
} from "@/src/constants/Styles";
import { Card, Logo, Title } from "@/components/ui";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import {
  getMainVehicle,
  getSortedLabels,
  getSoonestItem,
  formatDate,
} from "@/src/utils/vehicleMaintenance";
import type { Label } from "@/src/api/services/labelsService";

/** Quantas etiquetas entram na linha do tempo (a lista abaixo traz todas). */
const TIMELINE_LIMIT = 3;

const describeItems = (label: Label) =>
  label.itemsApplied
    ?.map((item) => item.maintenanceTypeName)
    .filter(Boolean)
    .join(" / ") || "Manutenção";

type TimelineEntry = {
  id: string;
  title: string;
  subtitle: string;
  upcoming: boolean;
};

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { vehicleId } = useLocalSearchParams<{ vehicleId?: string }>();
  const { data: customer, isLoading } = useCurrentCustomer();

  const vehicle = vehicleId
    ? customer?.vehicles?.find((v) => v.id === vehicleId)
    : getMainVehicle(customer);
  const labels = getSortedLabels(vehicle);

  const timeline: TimelineEntry[] = labels.slice(0, TIMELINE_LIMIT).map((label) => ({
    id: label.id,
    title: formatDate(label.createdAt),
    subtitle: describeItems(label),
    upcoming: false,
  }));

  const latest = labels[0];
  const soonest = getSoonestItem(latest);
  if (soonest?.nextChangeDate) {
    const dueItems = latest?.itemsApplied
      ?.filter((i) => formatDate(i.nextChangeDate) === formatDate(soonest.nextChangeDate))
      .map((i) => i.maintenanceTypeName)
      .filter(Boolean)
      .join(" e ");
    timeline.unshift({
      id: "upcoming",
      title: `${formatDate(soonest.nextChangeDate)} · Próxima revisão`,
      subtitle: dueItems || "Manutenção",
      upcoming: true,
    });
  }

  const openLabel = (labelId: string) =>
    router.push({ pathname: "/(tabs)/history/label", params: { labelId } });

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <Title style={styles.title}>Histórico</Title>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : labels.length === 0 ? (
        <View style={styles.centered}>
          <Logo variant="isotipo" width={LogoSizes.isotipoEmpty} />
          <Text style={styles.emptyTitle}>
            {vehicle ? "Nenhuma etiqueta" : "Nenhum veículo"}
          </Text>
          <Text style={styles.emptyText}>
            {vehicle
              ? "As trocas feitas nas lojas parceiras aparecem aqui."
              : "Seu veículo aparece aqui assim que for cadastrado."}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View>
            {timeline.map((entry, index) => {
              const isLast = index === timeline.length - 1;
              return (
                <View key={entry.id} style={styles.timelineItem}>
                  <View style={styles.markerColumn}>
                    {entry.upcoming ? (
                      <View style={styles.diamond} />
                    ) : (
                      <View style={styles.dot} />
                    )}
                    {!isLast && <View style={styles.line} />}
                  </View>
                  <View style={styles.timelineText}>
                    <Text style={styles.timelineTitle}>{entry.title}</Text>
                    <Text style={styles.timelineSubtitle}>{entry.subtitle}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.cards}>
            {labels.map((label) => (
              <Card key={label.id} onPress={() => openLabel(label.id)}>
                <Text style={styles.cardText}>
                  {formatDate(label.createdAt)} · {describeItems(label)}
                </Text>
              </Card>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const DOT = 14;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  title: {
    paddingHorizontal: Spacing.lg,
    fontSize: FontSizes.xl + 2,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    marginTop: Spacing.lg,
    fontFamily: Fonts.title,
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },

  timelineItem: {
    flexDirection: "row",
    minHeight: 64,
  },
  markerColumn: {
    width: 22,
    alignItems: "center",
    marginRight: Spacing.md - 2,
    paddingTop: 3,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: Colors.primary,
  },
  diamond: {
    width: DOT - 1,
    height: DOT - 1,
    marginTop: 1,
    backgroundColor: Colors.statusAttention,
    transform: [{ rotate: "45deg" }],
  },
  line: {
    flex: 1,
    width: 2,
    marginVertical: 2,
    backgroundColor: Colors.primary,
  },
  timelineText: {
    flex: 1,
    paddingBottom: Spacing.md,
  },
  timelineTitle: {
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  timelineSubtitle: {
    marginTop: 2,
    fontFamily: Fonts.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },

  cards: {
    marginTop: Spacing.lg,
    gap: Spacing.sm + 2,
  },
  cardText: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
});
