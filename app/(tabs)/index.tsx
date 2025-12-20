import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '@/src/constants/Styles';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>Bem-vindo de volta,</Text>
        <Text style={styles.headerTitle}>Rafael Fernando</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.mainCard}>
          <View style={styles.badgeContainer}>
            <View style={styles.badgeNeutral}>
              <Text style={styles.badgeText}>RVB2E03</Text>
            </View>
            <View style={styles.badgeNeutral}>
              <Text style={styles.badgeText}>Fiat Argo</Text>
            </View>
          </View>

          <View style={styles.counterSection}>
            <View style={styles.counterWrapper}>
              <View style={styles.counterOuterCircle}>
                <View style={styles.counterInnerCircle}>
                  <View style={styles.counterContent}>
                    <Text style={styles.counterNumber}>4</Text>
                    <Text style={styles.counterLabel}>DIAS</Text>
                    <View style={styles.counterDivider} />
                    <Text style={styles.counterSubtext}>
                      PARA A PRÓXIMA{'\n'}MANUTENÇÃO
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>1</Text>
              </View>
            </View>
          </View>

          <View style={styles.tagsContainer}>
            <View style={styles.tagDark}>
              <Text style={styles.tagText}>Mobil</Text>
            </View>
            <View style={styles.tagDark}>
              <Text style={styles.tagText}>5w30</Text>
            </View>
            <View style={styles.tagDark}>
              <Text style={styles.tagText}>Sintético</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.ctaCard}>
          <View style={styles.ctaContent}>
            <View style={styles.ctaTextContainer}>
              <Text style={styles.ctaTitle}>Agendar Manutenção</Text>
              <Text style={styles.ctaSubtitle}>Marque sua próxima revisão</Text>
            </View>
            <View style={styles.ctaIcon}>
              <Text style={styles.ctaArrow}>→</Text>
            </View>
          </View>
        </TouchableOpacity>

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
    backgroundColor: Colors.primary,
    paddingTop: 56,
    paddingBottom: 32,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    ...Shadows.header,
  },
  headerSubtitle: {
    color: Colors.whiteTransparent80,
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    marginBottom: 4,
  },
  headerTitle: {
    color: Colors.cardBg,
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
  },

  scrollView: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    marginTop: -24,
  },
  scrollContent: {
    paddingBottom: Spacing.lg,
  },

  mainCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },

  badgeContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  badgeNeutral: {
    backgroundColor: Colors.badgeNeutral,
    paddingHorizontal: Spacing.md - 2,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    color: Colors.textPrimary,
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
  },

  counterSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  counterWrapper: {
    position: 'relative',
  },
  counterOuterCircle: {
    width: 192,
    height: 192,
    borderRadius: 96,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.counter,
  },
  counterInnerCircle: {
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: '#FB923C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterContent: {
    alignItems: 'center',
  },
  counterNumber: {
    color: Colors.cardBg,
    fontSize: 60,
    fontWeight: FontWeights.bold,
  },
  counterLabel: {
    color: Colors.cardBg,
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
  },
  counterDivider: {
    width: 64,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginVertical: Spacing.sm,
  },
  counterSubtext: {
    color: Colors.cardBg,
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
  },
  notificationBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#2563EB',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.button,
  },
  notificationText: {
    color: Colors.cardBg,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
  },

  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  tagDark: {
    backgroundColor: Colors.badgeDark,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  tagText: {
    color: Colors.cardBg,
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
  },

  ctaCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.floatingButton,
  },
  ctaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ctaTextContainer: {
    flex: 1,
  },
  ctaTitle: {
    color: Colors.cardBg,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    marginBottom: 4,
  },
  ctaSubtitle: {
    color: '#BFDBFE',
    fontSize: FontSizes.sm,
  },
  ctaIcon: {
    width: 48,
    height: 48,
    backgroundColor: Colors.whiteTransparent,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaArrow: {
    color: Colors.cardBg,
    fontSize: FontSizes.xxl,
  },

  bottomSpacer: {
    height: Spacing.lg,
  },
});