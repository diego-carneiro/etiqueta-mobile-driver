import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '@/src/constants/Styles';

export default function HistoryScreen() {
  const maintenanceHistory = [
    {
      id: 1,
      date: '18/11/2025',
      status: 'completed',
      title: 'Óleo / filtro óleo',
      upcoming: false,
    },
    {
      id: 2,
      date: '18/11/2025',
      status: 'upcoming',
      title: 'Próxima revisão',
      upcoming: true,
    },
    {
      id: 3,
      date: '18/05/2025',
      status: 'completed',
      title: 'Óleo /filtro óleo/ filtro ar',
      upcoming: false,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Histórico de Manutenções</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.timelineContainer}>
          {maintenanceHistory.map((item, index) => (
            <View key={item.id} style={styles.timelineItem}>
              <View style={styles.timelineIconContainer}>
                <View style={[
                  styles.timelineIcon,
                  item.upcoming ? styles.timelineIconUpcoming : styles.timelineIconCompleted
                ]} />
                {index < maintenanceHistory.length - 1 && (
                  <View style={styles.timelineLine} />
                )}
              </View>

              <View style={styles.timelineContent}>
                <TouchableOpacity style={styles.maintenanceCard}>
                  <View style={styles.maintenanceHeader}>
                    <Text style={styles.maintenanceDate}>{item.date}</Text>
                    <View style={[
                      styles.statusBadge,
                      item.upcoming ? styles.statusBadgeUpcoming : styles.statusBadgeCompleted
                    ]}>
                      <Text style={styles.statusText}>
                        {item.upcoming ? 'Próxima revisão' : ''}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.maintenanceTitle}>{item.title}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    backgroundColor: Colors.cardBg,
    paddingTop: 56,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },

  timelineContainer: {
    flex: 1,
  },

  timelineItem: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },

  timelineIconContainer: {
    alignItems: 'center',
    marginRight: Spacing.md,
    width: 40,
  },
  timelineIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    backgroundColor: Colors.cardBg,
  },
  timelineIconCompleted: {
    borderColor: Colors.success,
  },
  timelineIconUpcoming: {
    borderColor: Colors.error,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginTop: Spacing.sm,
    minHeight: 60,
  },

  timelineContent: {
    flex: 1,
  },

  maintenanceCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },

  maintenanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  maintenanceDate: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
  },

  statusBadge: {
    paddingHorizontal: Spacing.md - 2,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusBadgeCompleted: {
    backgroundColor: Colors.success,
  },
  statusBadgeUpcoming: {
    backgroundColor: Colors.error,
  },
  statusText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.cardBg,
  },

  maintenanceTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.textPrimary,
  },

  bottomSpacer: {
    height: Spacing.lg,
  },
});