import type { Customer } from "@/src/api/services/customerService";
import type { Vehicle } from "@/src/api/services/carsService";
import type { Label, LabelItem } from "@/src/api/services/labelsService";

/**
 * Campos DateTime não-nulos do backend (.NET) chegam como
 * "0001-01-01T00:00:00" quando não preenchidos. Tratamos como ausentes.
 */
export const parseApiDate = (dateString?: string | null): Date | null => {
  if (!dateString) {
    return null;
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 1900) {
    return null;
  }
  return date;
};

const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const getMainVehicle = (
  customer?: Customer | null,
): Vehicle | undefined => {
  const vehicles = customer?.vehicles ?? [];
  return vehicles.find((vehicle) => vehicle.isMain) ?? vehicles[0];
};

export const getSortedLabels = (vehicle?: Vehicle | null): Label[] => {
  const labels = vehicle?.labels ?? [];
  return [...labels].sort(
    (a, b) =>
      (parseApiDate(b.createdAt)?.getTime() ?? 0) -
      (parseApiDate(a.createdAt)?.getTime() ?? 0),
  );
};

export const getLatestLabel = (vehicle?: Vehicle | null): Label | undefined =>
  getSortedLabels(vehicle)[0];

export const getSoonestItem = (
  label?: Label | null,
): LabelItem | undefined => {
  const items = label?.itemsApplied ?? [];
  return [...items]
    .filter((item) => !!parseApiDate(item.nextChangeDate))
    .sort(
      (a, b) =>
        parseApiDate(a.nextChangeDate)!.getTime() -
        parseApiDate(b.nextChangeDate)!.getTime(),
    )[0];
};

export const getDaysUntil = (dateString?: string | null): number | null => {
  const target = parseApiDate(dateString);
  if (!target) {
    return null;
  }
  const diffMs = target.setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export const findLabelItem = (
  label: Label | undefined,
  matcher: string,
): LabelItem | undefined =>
  label?.itemsApplied?.find((item) =>
    normalizeText(item.maintenanceTypeName ?? "").includes(normalizeText(matcher)),
  );

export const formatDate = (dateString?: string | null): string => {
  const date = parseApiDate(dateString);
  return date ? date.toLocaleDateString("pt-BR") : "";
};

/** 58600 → "58.600 km". */
export const formatKm = (km?: number | null): string => {
  if (km === null || km === undefined || !Number.isFinite(km) || km <= 0) {
    return "";
  }
  return `${String(Math.round(km)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} km`;
};

export const getFirstName = (name?: string | null): string =>
  (name ?? "").trim().split(/\s+/)[0] ?? "";

/** "Fiat Argo" */
export const getVehicleName = (vehicle?: Vehicle | null): string =>
  [vehicle?.brand, vehicle?.model].filter(Boolean).join(" ");

/**
 * Texto de um item aplicado, como nas trocas do Histórico: o óleo do motor
 * vira "Óleo 5W-30 sintético"; os demais usam o nome do item.
 */
export const describeLabelItem = (item: LabelItem): string => {
  const name = item.maintenanceTypeName ?? "";
  if (normalizeText(name).includes("oleo motor")) {
    const parts = [item.viscosity, item.composition?.toLowerCase()].filter(Boolean);
    return parts.length ? `Óleo ${parts.join(" ")}` : name;
  }
  return name;
};

/** Próxima troca do veículo, para o anel da Home e o Histórico. */
export const getNextChange = (vehicle?: Vehicle | null) => {
  const latest = getLatestLabel(vehicle);
  const soonest = getSoonestItem(latest);
  return {
    latest,
    soonest,
    days: getDaysUntil(soonest?.nextChangeDate),
    date: formatDate(soonest?.nextChangeDate),
    km: formatKm(soonest?.nextChangeInKm),
  };
};
