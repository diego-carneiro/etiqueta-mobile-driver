import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import {
  Card,
  ErrorState,
  Eyebrow,
  ICONS,
  Icon,
  ScreenTitle,
  SectionLabel,
  StatusPill,
  getTrocaStatus,
  TopBar,
  pullToRefresh,
  useScrolled,
} from "@/components/ui";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import { useRefreshByUser } from "@/src/api/hooks/useRefreshByUser";
import { getApiErrorMessage } from "@/src/api/errors";
import { ApprovalStatus } from "@/src/api/types/enums";
import {
  describeLabelItem,
  formatDate,
  formatKm,
  getMainVehicle,
  getNextChange,
  getSortedLabels,
  getVehicleName,
} from "@/src/utils/vehicleMaintenance";

/** A linha do tempo mostra a próxima revisão + as 3 últimas trocas. */
const TIMELINE_LIMIT = 3;
const MARKER = 28;

export default function HistoryScreen() {
  const { scrolled, ...scrollProps } = useScrolled();
  const { vehicleId } = useLocalSearchParams<{ vehicleId?: string }>();
  const { data: customer, isLoading, isError, error, refetch, isRefetching } =
    useCurrentCustomer();
  const { isRefetchingByUser, refetchByUser } = useRefreshByUser(refetch);

  const vehicle = vehicleId
    ? customer?.vehicles?.find((v) => v.id === vehicleId)
    : getMainVehicle(customer);
  const labels = getSortedLabels(vehicle);
  const next = getNextChange(vehicle);
  const pending = vehicle?.approvalStatus === ApprovalStatus.WaitingApproval;
  const status = getTrocaStatus(next.days, { pendente: pending });
  const recent = labels.slice(0, TIMELINE_LIMIT);
  const showNext = !!next.date;

  const eyebrow = [getVehicleName(vehicle).toUpperCase(), vehicle?.licensePlate]
    .filter(Boolean)
    .join(" · ");

  return (
    <View style={styles.container}>
      <TopBar offset={20} divider={scrolled} style={{ gap: 6 }}>
        {!!eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <ScreenTitle>Histórico</ScreenTitle>
      </TopBar>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={pullToRefresh(isRefetchingByUser, refetchByUser)}
        {...scrollProps}
      >

        {isLoading ? (
          <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: 80 }} />
        ) : isError && !customer ? (
          <ErrorState
            message={getApiErrorMessage(error, "Não foi possível carregar o histórico.")}
            onRetry={() => refetch()}
            retrying={isRefetching}
          />
        ) : labels.length === 0 ? (
          <Card radius={20} style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {vehicle ? "Nenhuma troca ainda" : "Nenhum carro cadastrado"}
            </Text>
            <Text style={styles.emptyText}>
              {vehicle
                ? "As trocas feitas nas lojas parceiras aparecem aqui."
                : "Seu carro aparece aqui assim que for cadastrado."}
            </Text>
          </Card>
        ) : (
          <>
            <Card radius={20} style={styles.timelineCard}>
              <SectionLabel>LINHA DO TEMPO</SectionLabel>
              <View>
                {showNext && (
                  <View style={styles.timelineItem}>
                    {recent.length > 0 && <View style={styles.line} />}
                    <View style={styles.marker}>
                      <View style={[styles.diamond, { backgroundColor: status.cor }]} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>Próxima revisão</Text>
                      <Text style={styles.itemSub}>
                        {next.date}
                        {next.km ? ` ou ${next.km}` : ""}
                      </Text>
                    </View>
                    <StatusPill status={status} />
                  </View>
                )}
                {recent.map((label, index) => (
                  <View key={label.id} style={styles.timelineItem}>
                    {index < recent.length - 1 && <View style={styles.line} />}
                    <View style={[styles.marker, styles.doneMarker]}>
                      <Icon d={ICONS.check} size={16} color={Colors.statusOk} strokeWidth={3} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>Manutenção feita</Text>
                      <Text style={styles.itemSub}>
                        {[formatDate(label.createdAt), label.companyName]
                          .filter(Boolean)
                          .join(" · ")}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>

            <SectionLabel>TODAS AS TROCAS</SectionLabel>
            <View style={{ gap: 12 }}>
              {labels.map((label) => (
                <Card key={label.id} radius={18} style={styles.trocaCard}>
                  <View style={styles.trocaTop}>
                    <Text style={styles.trocaDate}>{formatDate(label.createdAt)}</Text>
                    <Text style={styles.trocaKm}>{formatKm(label.mileage)}</Text>
                  </View>
                  {!!label.companyName && (
                    <Text style={styles.trocaStore}>{label.companyName}</Text>
                  )}
                  <View style={styles.chips}>
                    {(label.itemsApplied ?? []).map((item) => (
                      <View key={item.id} style={styles.chip}>
                        <Icon d={ICONS.check} size={12} color={Colors.primary} strokeWidth={3.4} />
                        <Text style={styles.chipText}>{describeLabelItem(item)}</Text>
                      </View>
                    ))}
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 16,
  },
  timelineCard: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingBottom: 14,
  },
  line: {
    position: "absolute",
    left: 13,
    top: MARKER,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.border,
  },
  marker: {
    width: MARKER,
    height: MARKER,
    alignItems: "center",
    justifyContent: "center",
  },
  doneMarker: {
    borderRadius: MARKER / 2,
    backgroundColor: Colors.ink,
  },
  diamond: {
    width: 17,
    height: 17,
    borderWidth: 2,
    borderColor: Colors.ink,
    transform: [{ rotate: "45deg" }],
  },
  itemTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.ink,
  },
  itemSub: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  trocaCard: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  trocaTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 12,
  },
  trocaDate: {
    fontFamily: Fonts.title,
    fontSize: 18,
    letterSpacing: 0.36,
    color: Colors.ink,
  },
  trocaKm: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  trocaStore: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: Colors.brandLight,
  },
  chipText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.ink,
  },
  emptyCard: {
    padding: 20,
    gap: 6,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: Fonts.title,
    fontSize: 18,
    color: Colors.ink,
    textTransform: "uppercase",
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
