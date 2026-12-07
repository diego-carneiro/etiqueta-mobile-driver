import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
} from "@/src/constants/Styles";
import { Button, Field, StepNav, StepProgress } from "@/components/ui";
import { useRouter } from "expo-router";
import { useRegisterAuth } from "@/src/api/hooks/useRegisterAuth";
import { getApiErrorMessage } from "@/src/api/errors";
import { isValidPlate, normalizePlate, onlyDigits } from "@/src/utils/normalize";
import { MOCK_MODE, MOCK_REGISTER } from "@/src/mock/config";

const TOTAL_STEPS = 3;

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mutateAsync: register, isPending } = useRegisterAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [termsAccepted, setTermsAccepted] = useState(MOCK_MODE);

  const [accountData, setAccountData] = useState(MOCK_MODE ? { ...MOCK_REGISTER.account } : {
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [personalData, setPersonalData] = useState(MOCK_MODE ? { ...MOCK_REGISTER.personal } : {
    name: "",
    phoneNumber: "",
    customerTaxId: "",
    postalCode: "",
    street: "",
    number: "",
    additionalInfo: "",
    neighborhood: "",
    city: "",
    state: "",
  });

  const [vehicleData, setVehicleData] = useState(MOCK_MODE ? { ...MOCK_REGISTER.vehicle } : {
    licensePlate: "",
    brand: "",
    model: "",
    year: "",
  });

  const setPersonal = (key: keyof typeof personalData) => (text: string) =>
    setPersonalData((prev) => ({ ...prev, [key]: text }));
  const setVehicle = (key: keyof typeof vehicleData) => (text: string) =>
    setVehicleData((prev) => ({ ...prev, [key]: text }));

  const validateAccount = () => {
    if (!accountData.email.trim() || !accountData.password || !accountData.confirmPassword) {
      Alert.alert("Campos obrigatórios", "Preencha e-mail e senha.");
      return false;
    }

    if (accountData.password !== accountData.confirmPassword) {
      Alert.alert("Senha inválida", "As senhas informadas não coincidem.");
      return false;
    }

    if (!termsAccepted) {
      Alert.alert("Termos de uso", "Você deve aceitar os termos para continuar.");
      return false;
    }

    return true;
  };

  const validatePersonal = () => {
    const d = personalData;
    if (!d.name.trim() || !d.phoneNumber.trim() || !d.customerTaxId.trim()) {
      Alert.alert("Campos obrigatórios", "Preencha nome, telefone e CPF/CNPJ.");
      return false;
    }

    const taxIdDigits = onlyDigits(d.customerTaxId);
    if (taxIdDigits.length !== 11 && taxIdDigits.length !== 14) {
      Alert.alert("CPF/CNPJ inválido", "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).");
      return false;
    }

    const phoneDigits = onlyDigits(d.phoneNumber);
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      Alert.alert("Telefone inválido", "Informe o telefone com DDD.");
      return false;
    }

    if (
      !d.postalCode.trim() ||
      !d.street.trim() ||
      !d.number.trim() ||
      !d.neighborhood.trim() ||
      !d.city.trim() ||
      !d.state.trim()
    ) {
      Alert.alert("Campos obrigatórios", "Preencha os campos principais de endereço.");
      return false;
    }

    if (onlyDigits(d.postalCode).length !== 8) {
      Alert.alert("CEP inválido", "Informe um CEP com 8 dígitos.");
      return false;
    }

    if (!/^[A-Z]{2}$/.test(d.state.trim().toUpperCase())) {
      Alert.alert("UF inválida", "Informe a UF com 2 letras (ex.: SP).");
      return false;
    }

    const numberValue = Number(d.number.trim());
    if (!Number.isInteger(numberValue) || numberValue <= 0) {
      Alert.alert("Número inválido", "Informe um número válido para o endereço.");
      return false;
    }

    return true;
  };

  const validateVehicle = () => {
    const d = vehicleData;
    if (!d.licensePlate.trim() || !d.brand.trim() || !d.model.trim() || !d.year.trim()) {
      Alert.alert("Campos obrigatórios", "Preencha os campos principais do veículo.");
      return false;
    }

    if (!isValidPlate(d.licensePlate)) {
      Alert.alert("Placa inválida", "Informe a placa no formato ABC1234 ou ABC1D23.");
      return false;
    }

    const yearValue = Number(d.year.trim());
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(yearValue) || yearValue < 1950 || yearValue > maxYear) {
      Alert.alert("Ano inválido", `Informe um ano entre 1950 e ${maxYear}.`);
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateVehicle()) {
      return;
    }

    try {
      await register({
        name: personalData.name.trim(),
        email: accountData.email.trim(),
        password: accountData.password,
        phoneNumber: onlyDigits(personalData.phoneNumber),
        // CPF/CNPJ sem formatação: o funcionário busca por GET
        // /customers/pending-approval?taxId=<somente dígitos>.
        taxId: onlyDigits(personalData.customerTaxId),
        vehicle: {
          licensePlate: normalizePlate(vehicleData.licensePlate),
          brand: vehicleData.brand.trim(),
          model: vehicleData.model.trim(),
          year: Number(vehicleData.year.trim()),
        },
        address: {
          postalCode: onlyDigits(personalData.postalCode),
          street: personalData.street.trim(),
          number: Number(personalData.number.trim()),
          additionalInfo: personalData.additionalInfo.trim(),
          neighborhood: personalData.neighborhood.trim(),
          city: personalData.city.trim(),
          state: personalData.state.trim().toUpperCase(),
        },
      });

      router.replace("/(auth)/pending-approval");
    } catch (error: any) {
      Alert.alert(
        "Erro no cadastro",
        getApiErrorMessage(error, "Não foi possível concluir o cadastro."),
      );
    }
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateAccount()) return;
    if (currentStep === 2 && !validatePersonal()) return;

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
      return;
    }

    handleSubmit();
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    } else {
      router.back();
    }
  };

  const renderAccountStep = () => (
    <View style={styles.form}>
      <Text style={styles.title}>Cadastro</Text>

      <Field
        placeholder="Email"
        value={accountData.email}
        onChangeText={(text) => setAccountData({ ...accountData, email: text })}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        editable={!isPending}
      />
      <Field
        placeholder="Senha"
        value={accountData.password}
        onChangeText={(text) => setAccountData({ ...accountData, password: text })}
        secureTextEntry
        editable={!isPending}
      />
      <Field
        placeholder="Confirmar senha"
        value={accountData.confirmPassword}
        onChangeText={(text) =>
          setAccountData({ ...accountData, confirmPassword: text })
        }
        secureTextEntry
        editable={!isPending}
      />

      <TouchableOpacity
        style={styles.termsBar}
        onPress={() => setTermsAccepted(!termsAccepted)}
        disabled={isPending}
        activeOpacity={0.85}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: termsAccepted }}
      >
        <Text style={styles.termsText}>Aceito os termos de uso</Text>
        <View style={styles.termsCheckbox}>
          {termsAccepted && <Check color={Colors.ink} size={20} strokeWidth={3} />}
        </View>
      </TouchableOpacity>

      <Button
        title="Avançar"
        variant="dark"
        onPress={handleNext}
        disabled={isPending}
        style={styles.advanceButton}
      />
    </View>
  );

  const renderPersonalStep = () => (
    <View style={styles.form}>
      <Text style={styles.title}>Cadastro</Text>

      <Field
        placeholder="Nome"
        value={personalData.name}
        onChangeText={setPersonal("name")}
        editable={!isPending}
      />
      <Field
        placeholder="CPF/CNPJ"
        maxLength={18}
        value={personalData.customerTaxId}
        onChangeText={setPersonal("customerTaxId")}
        keyboardType="numeric"
        editable={!isPending}
      />
      <Field
        placeholder="Telefone"
        value={personalData.phoneNumber}
        onChangeText={setPersonal("phoneNumber")}
        keyboardType="phone-pad"
        editable={!isPending}
      />

      <Text style={[styles.title, styles.subtitle]}>Endereço</Text>

      <Field
        placeholder="Cep"
        maxLength={9}
        value={personalData.postalCode}
        onChangeText={setPersonal("postalCode")}
        keyboardType="numeric"
        editable={!isPending}
      />
      <View style={styles.row}>
        <Field
          placeholder="Rua"
          value={personalData.street}
          onChangeText={setPersonal("street")}
          editable={!isPending}
          style={styles.flex3}
        />
        <Field
          placeholder="Número"
          value={personalData.number}
          onChangeText={setPersonal("number")}
          keyboardType="numeric"
          editable={!isPending}
          style={styles.flex1}
        />
      </View>
      <Field
        placeholder="Complemento"
        value={personalData.additionalInfo}
        onChangeText={setPersonal("additionalInfo")}
        editable={!isPending}
      />
      <Field
        placeholder="Bairro"
        value={personalData.neighborhood}
        onChangeText={setPersonal("neighborhood")}
        editable={!isPending}
      />
      <View style={styles.row}>
        <Field
          placeholder="Cidade"
          value={personalData.city}
          onChangeText={setPersonal("city")}
          editable={!isPending}
          style={styles.flex3}
        />
        <Field
          placeholder="Estado"
          value={personalData.state}
          onChangeText={(text) => setPersonal("state")(text.toUpperCase())}
          autoCapitalize="characters"
          maxLength={2}
          editable={!isPending}
          style={styles.flex1}
        />
      </View>
    </View>
  );

  const renderVehicleStep = () => (
    <View style={styles.form}>
      <Text style={styles.title}>CADASTRO VEÍCULO</Text>

      <Field
        placeholder="PLACA"
        maxLength={8}
        value={vehicleData.licensePlate}
        onChangeText={(text) => setVehicle("licensePlate")(text.toUpperCase())}
        autoCapitalize="characters"
        editable={!isPending}
      />
      <Field
        placeholder="FABRICANTE"
        value={vehicleData.brand}
        onChangeText={setVehicle("brand")}
        editable={!isPending}
      />
      <Field
        placeholder="MODELO"
        value={vehicleData.model}
        onChangeText={setVehicle("model")}
        editable={!isPending}
      />
      <Field
        placeholder="ANO"
        maxLength={4}
        value={vehicleData.year}
        onChangeText={setVehicle("year")}
        keyboardType="numeric"
        editable={!isPending}
        style={styles.yearField}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top + Spacing.md }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StepProgress step={currentStep} total={TOTAL_STEPS} />

      <View style={styles.skipRow}>
        {currentStep === 1 && (
          <TouchableOpacity
            onPress={() => router.replace("/(auth)/login")}
            hitSlop={12}
          >
            <Text style={styles.skipText}>Pular</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {currentStep === 1 && renderAccountStep()}
        {currentStep === 2 && renderPersonalStep()}
        {currentStep === 3 && renderVehicleStep()}
      </ScrollView>

      {currentStep > 1 && (
        <View style={{ paddingBottom: insets.bottom + Spacing.lg }}>
          <StepNav
            onBack={handleBack}
            onNext={handleNext}
            nextLabel={currentStep === TOTAL_STEPS ? "Concluir" : "Avançar"}
            loading={isPending}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  skipRow: {
    minHeight: 40,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  skipText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textLight,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  form: {
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    textAlign: "center",
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  subtitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  flex1: {
    flex: 1,
  },
  flex3: {
    flex: 3,
  },
  yearField: {
    marginTop: Spacing.sm,
  },
  termsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.ink,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md - 2,
    paddingHorizontal: Spacing.md,
  },
  termsText: {
    flex: 1,
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  termsCheckbox: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.xs,
    backgroundColor: "#E6E6E6",
    alignItems: "center",
    justifyContent: "center",
  },
  advanceButton: {
    marginTop: Spacing.lg,
  },
});
