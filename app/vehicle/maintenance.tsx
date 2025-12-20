import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows, IconSizes } from '@/src/constants/Styles';
import { useRouter } from 'expo-router';

export default function MaintenanceScreen() {
  const router = useRouter();
  const [selectedSpecs, setSelectedSpecs] = useState({
    oilBrand: 'Fiat Argo',
    oilType: 'Mobil',
    viscosity: '5w30',
    oilCategory: 'Sintético',
    filterType: 'Agranel',
  });

  const [maintenanceItems, setMaintenanceItems] = useState({
    oilMotor: '',
    oilFilter: '',
    airFilter: '',
    fuelFilter: '',
    cabinFilter: '',
    oilChange: '',
    cooling: '',
    brakeFluid: '',
  });

  const SpecButton = ({ label, isSelected, onPress }: any) => (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.specButton, isSelected && styles.specButtonActive]}
    >
      <Text style={[styles.specButtonText, isSelected && styles.specButtonTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft color={Colors.textPrimary} size={IconSizes.lg} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Manutenção</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Veículo</Text>
          <View style={styles.specRow}>
            <SpecButton label="Fiat Argo" isSelected={true} />
            <SpecButton label="RVB2E03" isSelected={false} />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.specRow}>
            <SpecButton label="Mobil" isSelected={true} />
            <SpecButton label="5w30" isSelected={true} />
            <SpecButton label="Sintético" isSelected={true} />
            <SpecButton label="Agranel" isSelected={true} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Itens de Manutenção</Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Óleo Motor"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.oilMotor}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, oilMotor: text})}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Filtro óleo motor"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.oilFilter}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, oilFilter: text})}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Filtro de ar"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.airFilter}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, airFilter: text})}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Filtro combustível"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.fuelFilter}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, fuelFilter: text})}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Filtro Cabine"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.cabinFilter}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, cabinFilter: text})}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Óleo câmbio"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.oilChange}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, oilChange: text})}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Arrefecimento"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.cooling}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, cooling: text})}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Óleo de freio"
              placeholderTextColor={Colors.textLight}
              value={maintenanceItems.brakeFluid}
              onChangeText={(text) => setMaintenanceItems({...maintenanceItems, brakeFluid: text})}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.submitButton}>
          <Text style={styles.submitButtonText}>Salvar Manutenção</Text>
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
    backgroundColor: Colors.cardBg,
    paddingTop: 56,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },

  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },

  specRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  specButton: {
    backgroundColor: Colors.cardBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  specButtonActive: {
    backgroundColor: Colors.badgeDark,
    borderColor: Colors.badgeDark,
  },
  specButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.textPrimary,
  },
  specButtonTextActive: {
    color: Colors.cardBg,
  },

  inputContainer: {
    marginBottom: Spacing.md,
  },
  input: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md + 2,
    alignItems: 'center',
    ...Shadows.button,
  },
  submitButtonText: {
    color: Colors.cardBg,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },

  bottomSpacer: {
    height: Spacing.lg,
  },
});