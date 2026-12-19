/**
 * Notificação "Cliente aprovado" (Correções V1 · item 3, C06 → C07).
 *
 * Quando a loja aprova o cadastro no App Parceiro (P07), o app sai do C06
 * (pendente) e abre o Início (C07). Nesse momento o celular mostra a
 * notificação "Cliente aprovado" e o app guarda a data: é o dia em que o
 * cliente começou a usar o app.
 *
 * A data oficial vem do backend (`approvalDate` em GET /customers/me); a
 * cópia local só serve para o aviso aparecer uma única vez por cliente.
 */
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Colors } from "@/src/constants/Styles";

const CHANNEL_ID = "cadastro";
const APPROVED_AT_KEY = "clientApprovedAt";
/**
 * Aprovação mais antiga que isso não gera aviso: o cliente já usava o app
 * (ex.: aprovado antes desta versão, ou reinstalou o app).
 */
const NOTIFY_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

// Mostra a notificação mesmo com o app aberto (é o caso do C06 → C07).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const approvedAtKey = (customerId?: string | null) =>
  customerId ? `${APPROVED_AT_KEY}:${customerId}` : APPROVED_AT_KEY;

/** Data (ISO) em que o cliente foi aprovado e começou a usar o app. */
export async function getClientApprovedAt(customerId?: string | null) {
  return AsyncStorage.getItem(approvedAtKey(customerId));
}

async function ensurePermission() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Cadastro",
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: Colors.primary,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

let running: Promise<void> | null = null;

/**
 * Registra a data de aprovação e mostra "Cliente aprovado". Só dispara uma
 * vez por cliente; chamadas seguintes não fazem nada. Se o backend informar
 * uma aprovação antiga (mais de 7 dias), só registra a data, sem aviso.
 */
export function notifyClientApproved(
  customerId?: string | null,
  approvalDate?: string | null,
) {
  // Evita aviso duplicado se duas telas chamarem ao mesmo tempo.
  running ??= notify(customerId, approvalDate).finally(() => {
    running = null;
  });
  return running;
}

async function notify(customerId?: string | null, approvalDate?: string | null) {
  const key = approvedAtKey(customerId);
  if (await AsyncStorage.getItem(key)) return;

  const approvedAt = approvalDate ? new Date(approvalDate) : null;
  const known = approvedAt && !Number.isNaN(approvedAt.getTime());
  await AsyncStorage.setItem(key, (known ? approvedAt : new Date()).toISOString());
  if (known && Date.now() - approvedAt.getTime() > NOTIFY_WINDOW_MS) return;

  try {
    if (Platform.OS === "web" || !(await ensurePermission())) return;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Cliente aprovado",
        body: "A loja aprovou seu cadastro. Agora você acompanha as trocas do seu carro pelo app.",
        color: Colors.primary,
      },
      trigger: Platform.OS === "android" ? { channelId: CHANNEL_ID } : null,
    });
  } catch {
    // Sem permissão ou sem suporte: o app segue para o Início normalmente.
  }
}
