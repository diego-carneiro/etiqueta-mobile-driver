/**
 * Enums do backend (EtiquetaDigital.API).
 *
 * Valores conforme o swagger (ApprovalStatusEnum) e
 * GET /reference-data/enums/approvalStatus:
 *   0 = WaitingApproval, 1 = Approved, 2 = Rejected.
 *
 * IMPORTANTE: `approvalStatusDescription` é o nome do enum em inglês
 * ("WaitingApproval", "Approved", "Rejected") e NÃO deve ser usado para
 * decidir acesso. Use sempre o valor numérico `approvalStatus`.
 */
export enum ApprovalStatus {
  WaitingApproval = 0,
  Approved = 1,
  Rejected = 2,
}

const DESCRIPTION_TO_STATUS: Record<string, ApprovalStatus> = {
  waitingapproval: ApprovalStatus.WaitingApproval,
  pending: ApprovalStatus.WaitingApproval,
  pendente: ApprovalStatus.WaitingApproval,
  aguardandoaprovacao: ApprovalStatus.WaitingApproval,
  approved: ApprovalStatus.Approved,
  aprovado: ApprovalStatus.Approved,
  rejected: ApprovalStatus.Rejected,
  rejeitado: ApprovalStatus.Rejected,
  reprovado: ApprovalStatus.Rejected,
};

const normalizeDescription = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z]/g, "")
    .toLowerCase();

/**
 * Converte o que vier do backend (número, string numérica ou descrição) em
 * ApprovalStatus. Retorna `null` quando não for possível determinar.
 */
export const parseApprovalStatus = (
  status?: number | string | null,
  description?: string | null,
): ApprovalStatus | null => {
  if (typeof status === "number" && status in ApprovalStatus) {
    return status as ApprovalStatus;
  }

  if (typeof status === "string" && status.trim() !== "") {
    const numeric = Number(status);
    if (!Number.isNaN(numeric) && numeric in ApprovalStatus) {
      return numeric as ApprovalStatus;
    }
    const fromName = DESCRIPTION_TO_STATUS[normalizeDescription(status)];
    if (fromName !== undefined) {
      return fromName;
    }
  }

  if (description) {
    const fromDescription = DESCRIPTION_TO_STATUS[normalizeDescription(description)];
    if (fromDescription !== undefined) {
      return fromDescription;
    }
  }

  return null;
};

export const isApproved = (
  status?: number | string | null,
  description?: string | null,
) => parseApprovalStatus(status, description) === ApprovalStatus.Approved;

/**
 * MaintenanceItemTypeEnum: o swagger só publica os valores [1..11], sem nomes.
 * O nome legível chega em `LabelItemDTO.maintenanceTypeName`.
 */
export type MaintenanceItemType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** Valores calculados em `LabelItemDTO.status` (ver GET /labels/last). */
export type LabelItemStatus = "Reviewed" | "Expired";

/** FuelTypeEnum (VehicleDTO.fuelType). */
export enum FuelType {
  Gasoline = 1,
  Ethanol = 2,
  Flex = 3,
  Diesel = 4,
  Cng = 5,
  Electric = 6,
  Hybrid = 7,
}
