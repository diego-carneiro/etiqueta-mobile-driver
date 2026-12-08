import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Animated,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  Camera,
  FileText,
  LogOut,
  Menu,
  User,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import Constants from "expo-constants";
import {
  Colors,
  Fonts,
  Spacing,
  BorderRadius,
  FontSizes,
  LogoSizes,
} from "@/src/constants/Styles";
import { Button, Card, Logo, Title } from "@/components/ui";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@/src/api/authStorage";
import {
  useCurrentCustomer,
  useUploadCustomerProfilePhoto,
} from "@/src/api/hooks/useCustomer";
import { API_BASE_URL } from "@/src/api/axios";
import { getApiErrorMessage } from "@/src/api/errors";
import { getMainVehicle } from "@/src/utils/vehicleMaintenance";
import { MOCK_MODE } from "@/src/mock/config";

// Modo mock: a foto "do servidor" é um asset local (offline).
const MOCK_AVATAR = require("@/src/mock/assets/avatar.png");

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [username, setUsername] = useState("Usuário");
  const [customerId, setCustomerId] = useState("");
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const { mutateAsync: uploadProfilePhoto, isPending: isUploadingPhoto } =
    useUploadCustomerProfilePhoto();
  const { data: customer } = useCurrentCustomer();
  const resolvedCustomerId = customer?.id ?? customerId;

  const vehicleCount = customer?.vehicles?.length ?? 0;
  const mainVehicle = getMainVehicle(customer);
  const appVersion = Constants.expoConfig?.version ?? "";
  const mainVehicleLabel = mainVehicle
    ? [mainVehicle.model, mainVehicle.year || null].filter(Boolean).join(" ")
    : "";
  const labelCount =
    customer?.vehicles?.reduce(
      (total, vehicle) => total + (vehicle.labels?.length ?? 0),
      0,
    ) ?? 0;

  useEffect(() => {
    const loadProfileData = async () => {
      const storedUsername = await authStorage.getUsername();
      const storedUserId = await authStorage.getUserId();
      const storedToken = await authStorage.getToken();

      if (storedUsername) {
        setUsername(storedUsername);
      }

      if (storedUserId) {
        setCustomerId(storedUserId);
      }

      setAuthToken(storedToken);
    };

    loadProfileData();
  }, []);

  useEffect(() => {
    if (customer?.name) {
      setUsername(customer.name);
    }
  }, [customer?.name]);

  const handleLogoutPress = () => {
    setShowMenu(false);
    setShowLogoutModal(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleCloseModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setShowLogoutModal(false);
    });
  };

  const handleConfirmLogout = async () => {
    try {
      await authStorage.clear();
      queryClient.clear();
      handleCloseModal();
      setTimeout(() => {
        router.replace("/(auth)/login");
      }, 200);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  const handleOpenTerms = () => {
    setShowMenu(false);
    router.push("/termsOfUse");
  };

  const handleOpenNotifications = () => {
    Alert.alert(
      "Notificações",
      "As configurações de notificação estarão disponíveis em breve.",
    );
  };

  const handlePickProfileImage = async () => {
    if (isUploadingPhoto) {
      return;
    }

    if (!resolvedCustomerId) {
      Alert.alert("Erro", "Não foi possível identificar o usuário para enviar a foto.");
      return;
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permissão necessária", "Permita o acesso à galeria para escolher uma foto.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) {
      return;
    }

    const asset = result.assets[0];

    try {
      setProfileImageUri(asset.uri);
      await uploadProfilePhoto({
        customerId: resolvedCustomerId,
        imageUri: asset.uri,
        fileName: asset.fileName ?? `profile-${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
      });
    } catch (error: any) {
      console.log("[ProfilePhoto] upload erro:", error?.response?.status, error?.response?.data);
      Alert.alert(
        "Erro no envio",
        getApiErrorMessage(error, "Não foi possível enviar a foto de perfil."),
      );
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <View style={styles.header}>
        <Title style={styles.title}>Perfil</Title>
        <TouchableOpacity
          onPress={() => setShowMenu(true)}
          hitSlop={12}
          accessibilityLabel="Menu"
        >
          <Menu color={Colors.textSecondary} size={22} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatar}
            activeOpacity={0.85}
            onPress={handlePickProfileImage}
            disabled={isUploadingPhoto}
            accessibilityLabel="Alterar foto de perfil"
          >
            {profileImageUri ? (
              <Image source={{ uri: profileImageUri }} style={styles.avatarImage} />
            ) : MOCK_MODE && customer?.hasProfilePhoto ? (
              <Image source={MOCK_AVATAR} style={styles.avatarImage} />
            ) : customer?.hasProfilePhoto && resolvedCustomerId && authToken ? (
              <Image
                source={{
                  uri: `${API_BASE_URL}/customers/${resolvedCustomerId}/profile-photo`,
                  headers: { Authorization: `Bearer ${authToken}` },
                }}
                style={styles.avatarImage}
              />
            ) : (
              <User color={Colors.primary} size={36} strokeWidth={2} />
            )}

            <View style={styles.cameraBadge}>
              {isUploadingPhoto ? (
                <ActivityIndicator color={Colors.onPrimary} size="small" />
              ) : (
                <Camera color={Colors.onPrimary} size={12} strokeWidth={2.5} />
              )}
            </View>
          </TouchableOpacity>

          <Text style={styles.userName}>{username}</Text>
        </View>

        <View style={styles.row}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Veículos</Text>
            <Text style={styles.statValue}>{vehicleCount}</Text>
            {!!mainVehicleLabel && (
              <Text style={styles.statFooter} numberOfLines={1}>
                {mainVehicleLabel}
              </Text>
            )}
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Etiquetas</Text>
            <Text style={styles.statValue}>{labelCount}</Text>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Configuração</Text>

        <View style={styles.row}>
          <Card style={styles.settingCard} onPress={handleOpenNotifications}>
            <Bell color={Colors.primary} size={20} strokeWidth={2} />
            <Text style={styles.settingLabel}>Notificação</Text>
          </Card>
          <Card style={styles.settingCard} onPress={handleOpenTerms}>
            <FileText color={Colors.primary} size={20} strokeWidth={2} />
            <Text style={styles.settingLabel}>Termos de uso</Text>
          </Card>
        </View>

        <View style={styles.spacer} />

        <View style={styles.footer}>
          <Logo variant="wordmark" width={LogoSizes.wordmark} />
          {!!appVersion && (
            <Text style={styles.version}>Versão {appVersion}</Text>
          )}
        </View>

        <Button
          title="Sair do perfil"
          variant="outlinePrimary"
          onPress={handleLogoutPress}
        />
      </ScrollView>

      {/* Menu (≡) */}
      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.menuBackdrop}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={[styles.menu, { top: insets.top + 52 }]}>
            <TouchableOpacity style={styles.menuItem} onPress={handleOpenTerms}>
              <FileText color={Colors.primary} size={18} />
              <Text style={styles.menuItemText}>Termos de uso</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.menuItem} onPress={handleLogoutPress}>
              <LogOut color={Colors.primary} size={18} />
              <Text style={styles.menuItemText}>Sair do perfil</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Confirmação de saída */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="none"
        onRequestClose={handleCloseModal}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={handleCloseModal}
          />

          <Animated.View
            style={[
              styles.modalContent,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    scale: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.9, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Title center style={styles.modalTitle}>Sair do perfil</Title>
            <Text style={styles.modalDescription}>
              Tem certeza que deseja sair? Você precisará entrar novamente.
            </Text>

            <View style={styles.modalButtons}>
              <Button
                title="Cancelar"
                variant="light"
                onPress={handleCloseModal}
                style={styles.modalButton}
              />
              <Button
                title="Sair"
                variant="primary"
                onPress={handleConfirmLogout}
                style={styles.modalButton}
              />
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const AVATAR = 84;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.xl + 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },

  avatarSection: {
    alignItems: "center",
    marginTop: Spacing.md,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: Colors.brandLight,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: AVATAR / 2,
  },
  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.background,
  },
  userName: {
    marginTop: Spacing.sm + 2,
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    textAlign: "center",
  },

  row: {
    flexDirection: "row",
    gap: Spacing.sm + 4,
  },
  statCard: {
    flex: 1,
    marginTop: Spacing.md,
    minHeight: 104,
  },
  statLabel: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  statValue: {
    marginTop: 2,
    fontFamily: Fonts.title,
    fontSize: FontSizes.xxl,
    color: Colors.textPrimary,
  },
  statFooter: {
    marginTop: Spacing.xs,
    fontFamily: Fonts.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },

  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm + 4,
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
  },
  settingCard: {
    flex: 1,
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md + 2,
  },
  settingLabel: {
    fontFamily: Fonts.semibold,
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },

  spacer: {
    flexGrow: 1,
    minHeight: Spacing.xl,
  },
  footer: {
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  version: {
    marginTop: Spacing.xs,
    fontFamily: Fonts.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },

  // Menu ≡
  menuBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 2, 14, 0.15)",
  },
  menu: {
    position: "absolute",
    right: Spacing.lg,
    minWidth: 200,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.xs,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md - 2,
  },
  menuItemText: {
    fontFamily: Fonts.semibold,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.divider,
  },

  // Modal de confirmação
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.overlay,
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    width: "85%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: FontSizes.xl,
    marginBottom: Spacing.sm,
  },
  modalDescription: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  modalButtons: {
    flexDirection: "row",
    gap: Spacing.sm + 4,
  },
  modalButton: {
    flex: 1,
  },
});
