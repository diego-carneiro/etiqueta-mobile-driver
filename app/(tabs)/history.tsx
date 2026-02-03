import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/src/constants/Styles";
import { Calendar, Wrench } from "lucide-react-native";

export default function HistoryScreen() {
  const generateMaintenanceHistory = () => {
    const history = [];
    const today = new Date();

    const nextReview = new Date(today);
    nextReview.setMonth(nextReview.getMonth() + 6);
    // Este é o item mais recente/futuro (Index 0)
    history.push({
      id: 0,
      date: nextReview.toLocaleDateString("pt-BR"),
      status: "upcoming",
      title: "Próxima revisão",
      upcoming: true,
    });

    for (let i = 0; i < 8; i++) {
      const date = new Date(today);
      date.setMonth(date.getMonth() - i * 6);

      history.push({
        id: i + 1,
        date: date.toLocaleDateString("pt-BR"),
        status: "completed",
        title: "Troca de óleo / Filtro de óleo",
        upcoming: false,
      });
    }

    return history;
  };

  const maintenanceHistory = generateMaintenanceHistory();

  return (
    <View style={styles.container}>
      <ScrollView
        style={[styles.scrollView, styles.inverted]} // Inverte a ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.timelineContainer}>
          {maintenanceHistory.map((item, index) => (
            <View key={item.id} style={[styles.timelineItem, styles.inverted]}>
              <View style={styles.timelineIconContainer}>
                <View
                  style={[
                    styles.timelineIcon,
                    item.upcoming
                      ? styles.timelineIconUpcoming
                      : styles.timelineIconCompleted,
                  ]}
                >
                  {!item.upcoming && <View style={styles.timelineIconDot} />}
                </View>

                {index > 0 && <View style={styles.timelineLine} />}
              </View>

              <View style={styles.timelineContent}>
                {item.upcoming ? (
                  <View style={styles.upcomingCard}>
                    <View style={styles.upcomingIconContainer}>
                      <Calendar color="#F59E0B" size={24} strokeWidth={2} />
                    </View>
                    <View style={styles.upcomingInfo}>
                      <Text style={styles.upcomingTitle}>Próxima revisão</Text>
                      <Text style={styles.upcomingDate}>{item.date}</Text>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.maintenanceCard}
                    activeOpacity={0.7}
                  >
                    <View style={styles.cardIconContainer}>
                      <Wrench color="#10B981" size={20} strokeWidth={2} />
                    </View>
                    <View style={styles.cardContent}>
                      <Text style={styles.maintenanceTitle}>{item.title}</Text>
                      <View style={styles.maintenanceFooter}>
                        <Text style={styles.maintenanceDate}>{item.date}</Text>
                        <View style={styles.statusBadgeCompleted}>
                          <View style={styles.statusDot} />
                          <Text style={styles.statusText}>Concluído</Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: 76,
    paddingBottom: 30,
  },
  scrollView: {
    flex: 1,
  },
  inverted: {
    transform: [{ scaleY: -1 }],
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingVertical: Spacing.xl,
  },

  timelineContainer: {
    flex: 1,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: Spacing.xxl,
  },
  timelineIconContainer: {
    alignItems: "center",
    marginRight: Spacing.md + 4,
    width: 32,
  },
  timelineIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  timelineIconCompleted: {
    borderColor: "#10B981",
  },
  timelineIconUpcoming: {
    borderColor: "#F59E0B",
    backgroundColor: "#FEF3C7",
  },
  timelineIconDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#E2E8F0",
    marginTop: -2,
    paddingTop: Spacing.sm + 2,
    minHeight: 40,
  },
  timelineContent: {
    flex: 1,
  },
  upcomingCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 16,
    padding: Spacing.md + 2,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FCD34D",
    elevation: 3,
  },
  upcomingIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: "#92400E",
    marginBottom: 4,
  },
  upcomingDate: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: "#B45309",
  },
  maintenanceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
  },
  cardIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  cardContent: {
    flex: 1,
  },
  maintenanceTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
    color: "#1E293B",
    marginBottom: Spacing.sm,
  },
  maintenanceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  maintenanceDate: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: "#64748B",
  },
  statusBadgeCompleted: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D1FAE5",
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
  statusText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: "#059669",
  },
});
