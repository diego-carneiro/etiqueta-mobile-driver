import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Colors,
  Fonts,
  Spacing,
  FontSizes,
  LogoSizes,
} from "@/src/constants/Styles";
import {
  Button,
  Checkbox,
  Field,
  Logo,
  StepNav,
  StepProgress,
  TextLink,
  Title,
} from "@/components/ui";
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
      <Title style={styles.title}>Criar conta</Title>

      <Field
        placeholder="E-mail"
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

      <Checkbox
        checked={termsAccepted}
        onToggle={() => setTermsAccepted(!termsAccepted)}
        label="Aceito os termos de uso"
        disabled={isPending}
      />
    </View>
  );

  const renderPersonalStep = () => (
    <View style={styles.form}>
      <Title style={styles.title}>Seus dados</Title>

      <Field
        placeholder="Nome completo"
        value={personalData.name}
        onChangeText={setPersonal("name")}
        autoComplete="name"
        editable={!isPending}
      />
      <Field
        placeholder="CPF"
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
        autoComplete="tel"
        editable={!isPending}
      />

      <Text style={styles.sectionTitle}>Endereço</Text>

      <Field
        placeholder="CEP"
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
          placeholder="UF"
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
      <Title style={styles.title}>Cadastro do veículo</Title>

      <Field
        placeholder="Placa"
        maxLength={8}
        value={vehicleData.licensePlate}
        onChangeText={(text) => setVehicle("licensePlate")(text.toUpperCase())}
        autoCapitalize="characters"
        editable={!isPending}
      />
      <Field
        placeholder="Fabricante"
        value={vehicleData.brand}
        onChangeText={setVehicle("brand")}
        editable={!isPending}
      />
      <Field
        placeholder="Modelo"
        value={vehicleData.model}
        onChangeText={setVehicle("model")}
        editable={!isPending}
      />
      <Field
        placeholder="Ano"
        maxLength={4}
        value={vehicleData.year}
        onChangeText={setVehicle("year")}
        keyboardType="numeric"
        editable={!isPending}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Isotipo azul · 48 dp, centro do topo, igual nos 3 passos */}
      <View style={styles.topBar}>
        <View style={styles.topSide} />
        <Logo variant="isotipo" width={LogoSizes.isotipoHeader} />
        <View style={[styles.topSide, styles.topSideRight]}>
          {currentStep === 1 && (
            <TextLink
              title="Pular"
              onPress={() => router.replace("/(auth)/login")}
            />
          )}
        </View>
      </View>

      <View style={styles.progress}>
        <StepProgress step={currentStep} total={TOTAL_STEPS} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {currentStep === 1 && renderAccountStep()}
        {currentStep === 2 && renderPersonalStep()}
        {currentStep === 3 && renderVehicleStep()}
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.lg }]}>
        {currentStep === 1 ? (
          <Button
            title="Avançar"
            variant="primary"
            onPress={handleNext}
            disabled={isPending}
          />
        ) : (
          <StepNav
            onBack={handleBack}
            onNext={handleNext}
            nextLabel={currentStep === TOTAL_STEPS ? "Concluir" : "Avançar"}
            loading={isPending}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    minHeight: 44,
  },
  topSide: {
    width: 64,
  },
  topSideRight: {
    alignItems: "flex-end",
  },
  progress: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  form: {
    gap: Spacing.sm + 4,
  },
  title: {
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  flex1: {
    flex: 1,
    minWidth: 0,
  },
  flex3: {
    flex: 3,
    minWidth: 0,
  },
  bottom: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
});
