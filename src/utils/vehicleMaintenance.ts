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
