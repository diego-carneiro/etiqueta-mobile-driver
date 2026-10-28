import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Footprints } from "lucide-react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
  Shadows,
  IconSizes,
} from "@/src/constants/Styles";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@/src/api/authStorage";

export default function PendingApprovalScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleBackToLogin = async () => {
    await authStorage.clear();
    queryClient.clear();
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          Vá até uma loja parceira para aprovação do cadastro
        </Text>

        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Footprints color={Colors.textSecondary} size={IconSizes.xl} />
          </View>
          <Text style={styles.cardTitle}>Cadastro pendente</Text>
          <Text style={styles.cardSubtitle}>Aguardando aprovação</Text>
        </View>

        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackToLogin}
        >
          <Text style={styles.backButtonText}>Voltar para login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  card: {
    backgroundColor: "#FEF3C7",
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: "#FCD34D",
    padding: Spacing.xl,
    alignItems: "center",
    ...Shadows.card,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.cardBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: "#92400E",
    marginBottom: Spacing.xs,
  },
  cardSubtitle: {
    fontSize: FontSizes.md,
    color: "#B45309",
  },
  backButton: {
    marginTop: Spacing.xxl,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
  },
});
