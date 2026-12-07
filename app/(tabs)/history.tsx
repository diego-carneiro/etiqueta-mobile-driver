import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import {
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "@/src/constants/Styles";
import { OutlinedBox } from "@/components/ui";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import {
  getMainVehicle,
  getSortedLabels,
  getSoonestItem,
  formatDate,
} from "@/src/utils/vehicleMaintenance";
import type { Label } from "@/src/api/services/labelsService";

/** Quantas etiquetas aparecem na linha do tempo (a lista abaixo traz todas). */
const TIMELINE_LIMIT = 3;

type TimelineEntry = {
  id: string;
  date: string;
  title: string;
  upcoming: boolean;
};

const describeLabel = (label: Label) =>
  label.itemsApplied
    ?.map((item) => item.maintenanceTypeName)
    .filter(Boolean)
    .join(" / ") || "Manutenção";

const toEntry = (label: Label): TimelineEntry => ({
  id: label.id,
  date: formatDate(label.createdAt),
  title: describeLabel(label),
  upcoming: false,
});

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { vehicleId } = useLocalSearchParams<{ vehicleId?: string }>();
  const { data: customer, isLoading } = useCurrentCustomer();

  const vehicle = vehicleId
    ? customer?.vehicles?.find((v) => v.id === vehicleId)
    : getMainVehicle(customer);

  const sortedLabels = getSortedLabels(vehicle);
  const entries = sortedLabels.map(toEntry);

  const timeline: TimelineEntry[] = entries.slice(0, TIMELINE_LIMIT);
  const soonestItem = getSoonestItem(sortedLabels[0]);
  if (soonestItem?.nextChangeDate) {
    timeline.unshift({
      id: "upcoming",
      date: formatDate(soonestItem.nextChangeDate),
      title: "Próxima revisão",
      upcoming: true,
    });
  }

  if (isLoading || !vehicle || entries.length === 0) {
    return (
      <View style={styles.centered}>
        {isLoading ? (
          <ActivityIndicator color={Colors.primary} size="large" />
        ) : (
          <Text style={styles.emptyText}>
            {!vehicle
              ? "Nenhum veículo cadastrado ainda."
              : "Nenhuma etiqueta registrada para este veículo."}
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.timeline}>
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
                <Text style={styles.timelineText}>
                  <Text style={styles.timelineDate}>{entry.date}</Text>
                  {"   "}
                  {entry.title}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.cards}>
          {entries.map((entry) => (
            <OutlinedBox key={entry.id}>
              <Text style={styles.cardText}>
                {entry.date} {entry.title}
              </Text>
            </OutlinedBox>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const MARKER = 34;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
  },

  timeline: {
    paddingLeft: Spacing.md,
  },
  timelineItem: {
    flexDirection: "row",
    minHeight: 120,
  },
  markerColumn: {
    width: MARKER,
    alignItems: "center",
    marginRight: Spacing.md,
  },
  dot: {
    width: MARKER,
    height: MARKER + 4,
    borderRadius: MARKER / 2,
    backgroundColor: Colors.success,
  },
  diamond: {
    width: MARKER - 10,
    height: MARKER - 10,
    marginVertical: 5,
    backgroundColor: Colors.error,
    transform: [{ rotate: "45deg" }],
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.ink,
  },
  timelineText: {
    flex: 1,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
    paddingTop: 8,
  },
  timelineDate: {
    fontWeight: FontWeights.regular,
  },

  cards: {
    marginTop: Spacing.xl,
    gap: Spacing.lg,
  },
  cardText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
});
