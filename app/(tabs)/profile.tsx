import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { Colors, Fonts } from "@/src/constants/Styles";
import {
  BackButton,
  Button,
  Card,
  ICONS,
  Icon,
  ScreenTitle,
  SectionLabel,
  StatusPill,
  getTrocaStatus,
  TopBar,
  useScrolled,
} from "@/components/ui";
import { authStorage } from "@/src/api/authStorage";
import {
  useCurrentCustomer,
  useUploadCustomerProfilePhoto,
} from "@/src/api/hooks/useCustomer";
import { API_BASE_URL } from "@/src/api/axios";
import { getApiErrorMessage } from "@/src/api/errors";
import { ApprovalStatus } from "@/src/api/types/enums";
import {
  getMainVehicle,
  getNextChange,
  getVehicleName,
} from "@/src/utils/vehicleMaintenance";
import { MOCK_MODE } from "@/src/mock/config";

// Modo mock: a foto "do servidor" é um asset local (offline).
const MOCK_AVATAR = require("@/src/mock/assets/avatar.png");

/** Contato de suporte que já consta nos Termos de uso. */
const SUPPORT_EMAIL = "suporte@unionxbi.com";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scrolled, ...scrollProps } = useScrolled();
  const queryClient = useQueryClient();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showNotifToast, setShowNotifToast] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [username, setUsername] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const { mutateAsync: uploadProfilePhoto, isPending: isUploadingPhoto } =
    useUploadCustomerProfilePhoto();
  const { data: customer } = useCurrentCustomer();
  const resolvedCustomerId = customer?.id ?? customerId;

  const mainVehicle = getMainVehicle(customer);
  const mainVehicleLabel = mainVehicle
    ? [getVehicleName(mainVehicle), mainVehicle.year || null].filter(Boolean).join(" ")
    : "";
  const vehicleStatus = getTrocaStatus(getNextChange(mainVehicle).days, {
    pendente: mainVehicle?.approvalStatus === ApprovalStatus.WaitingApproval,
  });
  const labelCount =
    customer?.vehicles?.reduce(
      (total, vehicle) => total + (vehicle.labels?.length ?? 0),
      0,
    ) ?? 0;
  const initial = (username.trim()[0] ?? "").toUpperCase();

  useEffect(() => {
    const loadProfileData = async () => {
      const [storedUsername, storedUserId, storedToken] = await Promise.all([
        authStorage.getUsername(),
        authStorage.getUserId(),
        authStorage.getToken(),
      ]);
      if (storedUsername) setUsername(storedUsername);
      if (storedUserId) setCustomerId(storedUserId);
      setAuthToken(storedToken);
    };
    loadProfileData();
  }, []);

  useEffect(() => {
    if (customer?.name) setUsername(customer.name);
  }, [customer?.name]);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate("/(tabs)/home");
  };

  const handleLogoutPress = () => {
    setShowMenu(false);
    setShowLogoutModal(true);
    Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };

  const handleCloseModal = () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() =>
      setShowLogoutModal(false),
    );
  };

  const handleConfirmLogout = async () => {
    try {
      await authStorage.clear();
      queryClient.clear();
      handleCloseModal();
      setTimeout(() => router.replace("/(auth)/login"), 200);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  const handleOpenTerms = () => {
    setShowMenu(false);
    router.push("/termsOfUse");
  };

  const handleNotifications = () => {
    setShowNotifToast(true);
    setTimeout(() => setShowNotifToast(false), 2500);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Excluir minha conta",
      `Para excluir sua conta e seus dados, fale com o suporte: ${SUPPORT_EMAIL}`,
    );
  };

  const handlePickProfileImage = async () => {
    if (isUploadingPhoto) return;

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

    if (result.canceled || !result.assets?.length) return;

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
      Alert.alert(
        "Erro no envio",
        getApiErrorMessage(error, "Não foi possível enviar a foto de perfil."),
      );
    }
  };

  const avatarSource = profileImageUri
    ? { uri: profileImageUri }
    : MOCK_MODE && customer?.hasProfilePhoto
      ? MOCK_AVATAR
      : customer?.hasProfilePhoto && resolvedCustomerId && authToken
        ? {
            uri: `${API_BASE_URL}/customers/${resolvedCustomerId}/profile-photo`,
            headers: { Authorization: `Bearer ${authToken}` },
          }
        : null;

  return (
    <View style={styles.container}>
      <TopBar offset={12} divider={scrolled} style={styles.header}>
        <BackButton onPress={handleBack} />
        <ScreenTitle size={22} style={{ letterSpacing: 0.88 }}>Perfil</ScreenTitle>
        <TouchableOpacity
          onPress={() => setShowMenu(true)}
          accessibilityRole="button"
          accessibilityLabel="Menu"
          style={styles.iconButton}
        >
          <Icon d={ICONS.menu} strokeWidth={2.2} />
        </TouchableOpacity>
      </TopBar>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        {...scrollProps}
      >

        <Card radius={24} style={styles.identity}>
          <TouchableOpacity
            style={styles.avatar}
            activeOpacity={0.85}
            onPress={handlePickProfileImage}
            disabled={isUploadingPhoto}
            accessibilityRole="button"
            accessibilityLabel="Trocar foto de perfil"
          >
            {avatarSource ? (
              <Image source={avatarSource} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarInitial}>{initial || "?"}</Text>
            )}
            <View style={styles.cameraBadge}>
              {isUploadingPhoto ? (
                <ActivityIndicator color={Colors.onPrimary} size="small" />
              ) : (
                <Svg width={13} height={13} viewBox="0 0 24 24">
                  <Path d={ICONS.camera} fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinejoin="round" />
                  <Circle cx={12} cy={13} r={3.5} fill="none" stroke="#FFFFFF" strokeWidth={2.4} />
                </Svg>
              )}
            </View>
          </TouchableOpacity>
          <View style={{ flex: 1, gap: 4, minWidth: 0 }}>
            <Text style={styles.name} numberOfLines={2}>
              {username || "Motorista"}
            </Text>
            {!!customer?.email && (
              <Text style={styles.email} numberOfLines={1}>
                {customer.email}
              </Text>
            )}
          </View>
        </Card>

        <View style={styles.statsRow}>
          <Card
            radius={20}
            style={styles.statCard}
            onPress={
              mainVehicle
                ? () =>
                    router.push({
                      pathname: "/(tabs)/home/vehicle",
                      params: { vehicleId: mainVehicle.id },
                    })
                : undefined
            }
            accessibilityLabel="Ver veículo"
          >
            <SectionLabel style={styles.statLabel}>VEÍCULOS CADASTRADOS</SectionLabel>
            <Text style={styles.statVehicle} numberOfLines={2}>
              {mainVehicleLabel || "Nenhum"}
            </Text>
            {!!mainVehicle && <StatusPill status={vehicleStatus} />}
          </Card>
          <Card radius={20} style={styles.statCard}>
            <SectionLabel style={styles.statLabel}>NÚMEROS DE ETIQUETAS</SectionLabel>
            <Text style={styles.statNumber}>{labelCount}</Text>
            <Text style={styles.statFoot}>
              {labelCount === 1 ? "troca registrada" : "trocas registradas"}
            </Text>
          </Card>
        </View>

        <View style={{ gap: 8 }}>
          <SectionLabel>CONFIGURAÇÃO</SectionLabel>
          <Card radius={20} style={{ overflow: "hidden" }}>
            <TouchableOpacity style={styles.row} onPress={handleNotifications} activeOpacity={0.7}>
              <Icon d={ICONS.bell} size={22} color={Colors.primary} />
              <Text style={styles.rowText}>Notificação</Text>
              <Icon d={ICONS.chevronRight} size={18} color={Colors.textSecondary} strokeWidth={2.4} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.row, styles.rowDivider]} onPress={handleOpenTerms} activeOpacity={0.7}>
              <Icon d={ICONS.doc} size={22} color={Colors.primary} />
              <Text style={styles.rowText}>Termos de uso</Text>
              <Icon d={ICONS.chevronRight} size={18} color={Colors.textSecondary} strokeWidth={2.4} />
            </TouchableOpacity>
          </Card>
          {showNotifToast && (
            <View accessibilityRole="alert" style={styles.toast}>
              <Text style={styles.toastText}>Disponível em breve</Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Button
            title="Sair do perfil"
            variant="dark"
            icon={ICONS.logout}
            height={54}
            onPress={handleLogoutPress}
          />
          <TouchableOpacity onPress={handleDeleteAccount} style={styles.deleteLink}>
            <Text style={styles.deleteText}>Excluir minha conta</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Menu (≡) */}
      <Modal visible={showMenu} transparent animationType="fade" onRequestClose={() => setShowMenu(false)}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowMenu(false)}>
          <View style={[styles.menu, { top: insets.top + 12 + 58 }]}>
            <TouchableOpacity style={styles.menuItem} onPress={handleOpenTerms}>
              <Text style={styles.rowText}>Termos de uso</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.menuItem, styles.rowDivider]} onPress={handleLogoutPress}>
              <Text style={styles.rowText}>Sair do perfil</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Confirmação de saída */}
      <Modal visible={showLogoutModal} transparent animationType="none" onRequestClose={handleCloseModal}>
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={handleCloseModal} />
          <Animated.View
            style={[
              styles.modalContent,
              {
                transform: [
                  { scale: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
                ],
              },
            ]}
          >
            <ScreenTitle size={20}>Sair do perfil</ScreenTitle>
            <Text style={styles.modalText}>
              Tem certeza que deseja sair? Você precisará entrar novamente.
            </Text>
            <View style={styles.modalButtons}>
              <Button title="Cancelar" variant="outline" height={52} style={{ flex: 1 }} onPress={handleCloseModal} />
              <Button title="Sair" variant="dark" height={52} style={{ flex: 1 }} onPress={handleConfirmLogout} />
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.brandLight,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarInitial: {
    fontFamily: Fonts.title,
    fontSize: 26,
    color: Colors.primary,
  },
  cameraBadge: {
    position: "absolute",
    right: -4,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: Fonts.title,
    fontSize: 20,
    letterSpacing: 0.4,
    color: Colors.ink,
  },
  email: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 6,
  },
  statLabel: {
    fontSize: 10,
    letterSpacing: 2,
  },
  statVehicle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.ink,
  },
  statNumber: {
    fontFamily: Fonts.title,
    fontSize: 30,
    lineHeight: 32,
    color: Colors.ink,
  },
  statFoot: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 52,
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  rowText: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 16,
    color: Colors.ink,
  },
  toast: {
    backgroundColor: Colors.ink,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  toastText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
    color: Colors.onInk,
  },
  footer: {
    marginTop: "auto",
    gap: 4,
    paddingTop: 8,
  },
  deleteLink: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
    color: Colors.textSecondary,
    textDecorationLine: "underline",
  },
  menu: {
    position: "absolute",
    right: 20,
    width: 210,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: Colors.ink,
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 18 },
    elevation: 8,
  },
  menuItem: {
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalContent: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 22,
    gap: 12,
  },
  modalText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
});
