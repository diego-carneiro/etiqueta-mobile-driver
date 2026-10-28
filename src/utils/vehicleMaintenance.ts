import type { Customer } from "@/src/api/services/customerService";
import type { Vehicle } from "@/src/api/services/carsService";
import type { Label, LabelItem } from "@/src/api/services/labelsService";

export const getMainVehicle = (
  customer?: Customer | null,
): Vehicle | undefined => {
  const vehicles = customer?.vehicles ?? [];
  return vehicles.find((vehicle) => vehicle.isMain) ?? vehicles[0];
};

export const getSortedLabels = (vehicle?: Vehicle | null): Label[] => {
  const labels = vehicle?.labels ?? [];
  return [...labels].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
};

export const getLatestLabel = (vehicle?: Vehicle | null): Label | undefined =>
  getSortedLabels(vehicle)[0];

export const getSoonestItem = (
  label?: Label | null,
): LabelItem | undefined => {
  const items = label?.itemsApplied ?? [];
  return [...items]
    .filter((item) => !!item.nextChangeDate)
    .sort(
      (a, b) =>
        new Date(a.nextChangeDate).getTime() -
        new Date(b.nextChangeDate).getTime(),
    )[0];
};

export const getDaysUntil = (dateString?: string | null): number | null => {
  if (!dateString) {
    return null;
  }
  const target = new Date(dateString);
  if (Number.isNaN(target.getTime())) {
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
    item.maintenanceTypeName?.toLowerCase().includes(matcher.toLowerCase()),
  );

export const formatDate = (dateString?: string | null): string => {
  if (!dateString) {
    return "";
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString("pt-BR");
};
