import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import {
  BackButton,
  Button,
  Card,
  ErrorState,
  Field,
  FormScrollView,
  ScreenTitle,
  SectionLabel,
  TopBar,
} from "@/components/ui";
import {
  useChangeCustomerPassword,
  useCurrentCustomer,
  useUpdateCustomer,
} from "@/src/api/hooks/useCustomer";
import type { Customer } from "@/src/api/services/customerService";
import { getApiErrorMessage } from "@/src/api/errors";
import { formatCep, formatPhone, onlyDigits } from "@/src/utils/normalize";
import { formatCpf } from "@/src/utils/cpf";
import { PASSWORD_HINT, validatePassword } from "@/src/utils/password";

type FormData = {
  name: string;
  email: string;
  phoneNumber: string;
  postalCode: string;
  street: string;
  number: string;
  additionalInfo: string;
  neighborhood: string;
  city: string;
  state: string;
};

const toForm = (customer: Customer): FormData => ({
  name: customer.name ?? "",
  email: customer.email ?? "",
  phoneNumber: formatPhone(customer.phoneNumber),
  postalCode: formatCep(customer.address?.postalCode),
  street: customer.address?.street ?? "",
  number: customer.address?.number ? String(customer.address.number) : "",
  additionalInfo: customer.address?.additionalInfo ?? "",
  neighborhood: customer.address?.neighborhood ?? "",
  city: customer.address?.city ?? "",
  state: customer.address?.state ?? "",
});

/**
 * Meus dados: GET /customers/me (leitura), PUT /customers/{id} (nome,
 * e-mail, celular e endereço) e PATCH /customers/{id}/password (senha).
 * O CPF (taxId) é imutável na API e aparece só para consulta.
 */
export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: customer, isLoading, isError, error, refetch, isRefetching } =
    useCurrentCustomer();
  const updateCustomer = useUpdateCustomer();
  const changePassword = useChangeCustomerPassword();

  const [form, setForm] = useState<FormData | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Preenche o formulário uma vez, quando os dados chegam.
  useEffect(() => {
    if (customer && !form) setForm(toForm(customer));
  }, [customer, form]);

  const set = (key: keyof FormData) => (text: string) =>
    setForm((prev) => (prev ? { ...prev, [key]: text } : prev));

  const goBack = () => router.navigate("/(tabs)/profile");

  const validate = (d: FormData) => {
    if (!d.name.trim() || !d.email.trim() || !d.phoneNumber.trim()) {
      return "Preencha nome, e-mail e celular.";
    }
    if (!d.email.trim().includes("@")) return "Informe um e-mail válido.";
    const phone = onlyDigits(d.phoneNumber);
    if (phone.length < 10 || phone.length > 11) return "Informe o celular com DDD.";
    if (
      !d.postalCode.trim() ||
      !d.street.trim() ||
      !d.number.trim() ||
      !d.neighborhood.trim() ||
      !d.city.trim() ||
      !d.state.trim()
    ) {
      return "Preencha os campos principais do endereço.";
    }
    if (onlyDigits(d.postalCode).length !== 8) return "Informe um CEP com 8 dígitos.";
    if (!/^[A-Z]{2}$/.test(d.state.trim().toUpperCase())) {
      return "Informe a sigla do estado com 2 letras (ex.: SP).";
    }
    const number = Number(d.number.trim());
    if (!Number.isInteger(number) || number <= 0) return "Informe um número válido para o endereço.";
    return null;
  };

  const handleSave = async () => {
    if (!customer || !form) return;
    const problem = validate(form);
    if (problem) {
      Alert.alert("Confira seus dados", problem);
      return;
    }
    try {
      await updateCustomer.mutateAsync({
        customerId: customer.id,
        params: {
          name: form.name.trim(),
          email: form.email.trim(),
          phoneNumber: onlyDigits(form.phoneNumber),
          address: {
            postalCode: onlyDigits(form.postalCode),
            street: form.street.trim(),
            number: Number(form.number.trim()),
            additionalInfo: form.additionalInfo.trim() || null,
            neighborhood: form.neighborhood.trim(),
            city: form.city.trim(),
            state: form.state.trim().toUpperCase(),
          },
        },
      });
      Alert.alert("Dados salvos", "Suas informações foram atualizadas.");
    } catch (err) {
      Alert.alert("Erro ao salvar", getApiErrorMessage(err, "Não foi possível salvar seus dados."));
    }
  };

  const handleChangePassword = async () => {
    if (!customer) return;
    const problem = validatePassword(password);
    if (problem) {
      Alert.alert("Senha inválida", problem);
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Senha inválida", "As senhas informadas não coincidem.");
      return;
    }
    try {
      await changePassword.mutateAsync({ customerId: customer.id, newPassword: password });
      setPassword("");
      setConfirmPassword("");
      Alert.alert("Senha alterada", "Use a nova senha no próximo login.");
    } catch (err) {
      Alert.alert("Erro ao alterar", getApiErrorMessage(err, "Não foi possível alterar a senha."));
    }
  };

  const busy = updateCustomer.isPending || changePassword.isPending;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TopBar offset={12} style={styles.header}>
        <BackButton onPress={goBack} label="Voltar ao perfil" />
        <ScreenTitle size={22} style={{ flex: 1, letterSpacing: 0.88 }}>
          Meus dados
        </ScreenTitle>
      </TopBar>

      {isLoading || (!form && !isError) ? (
        <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: 80 }} />
      ) : !form ? (
        <View style={styles.content}>
          <ErrorState
            message={getApiErrorMessage(error, "Não foi possível carregar seus dados.")}
            onRetry={() => refetch()}
            retrying={isRefetching}
          />
        </View>
      ) : (
        <FormScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          <SectionLabel>DADOS PESSOAIS</SectionLabel>
          <Field label="Nome completo" value={form.name} onChangeText={set("name")} autoComplete="name" maxLength={200} editable={!busy} />
          <Field
            label="E-mail"
            value={form.email}
            onChangeText={set("email")}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            maxLength={254}
            editable={!busy}
          />
          <Field
            label="Celular (WhatsApp)"
            value={form.phoneNumber}
            onChangeText={(t) => set("phoneNumber")(formatPhone(t))}
            keyboardType="phone-pad"
            autoComplete="tel"
            maxLength={15}
            editable={!busy}
          />
          <Card radius={16} style={styles.readOnly}>
            <Text style={styles.readOnlyLabel}>CPF</Text>
            <Text style={styles.readOnlyValue}>
              {customer?.taxId ? formatCpf(customer.taxId) : "—"}
            </Text>
            <Text style={styles.readOnlyHint}>O CPF não pode ser alterado.</Text>
          </Card>

          <SectionLabel style={{ marginTop: 8 }}>ENDEREÇO</SectionLabel>
          <Field
            label="CEP"
            value={form.postalCode}
            onChangeText={(t) => set("postalCode")(formatCep(t))}
            keyboardType="number-pad"
            autoComplete="postal-code"
            maxLength={9}
            editable={!busy}
          />
          <View style={styles.row}>
            <Field label="Rua" containerStyle={{ flex: 2.2 }} value={form.street} onChangeText={set("street")} maxLength={200} editable={!busy} />
            <Field label="Número" containerStyle={{ flex: 1 }} value={form.number} onChangeText={set("number")} keyboardType="number-pad" editable={!busy} />
          </View>
          <Field label="Complemento" placeholder="Opcional" value={form.additionalInfo} onChangeText={set("additionalInfo")} maxLength={500} editable={!busy} />
          <Field label="Bairro" value={form.neighborhood} onChangeText={set("neighborhood")} maxLength={200} editable={!busy} />
          <View style={styles.row}>
            <Field label="Cidade" containerStyle={{ flex: 2.2 }} value={form.city} onChangeText={set("city")} maxLength={100} editable={!busy} />
            <Field
              label="Estado"
              containerStyle={{ flex: 1 }}
              value={form.state}
              onChangeText={set("state")}
              autoCapitalize="characters"
              maxLength={2}
              editable={!busy}
            />
          </View>
          <Button title="Salvar dados" onPress={handleSave} loading={updateCustomer.isPending} disabled={busy} />

          <SectionLabel style={{ marginTop: 16 }}>ALTERAR SENHA</SectionLabel>
          <Field
            label="Nova senha"
            hint={PASSWORD_HINT}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            editable={!busy}
          />
          <Field
            label="Repita a nova senha"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoComplete="new-password"
            editable={!busy}
          />
          <Button
            title="Alterar senha"
            variant="outline"
            onPress={handleChangePassword}
            loading={changePassword.isPending}
            disabled={busy}
          />
        </FormScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 14,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  readOnly: {
    padding: 14,
    gap: 2,
  },
  readOnlyLabel: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.ink,
  },
  readOnlyValue: {
    fontFamily: Fonts.semibold,
    fontSize: 16,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  readOnlyHint: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
