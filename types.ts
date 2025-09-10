
export interface Audit {
  id: number;
  locationId: string;
  startDate: string;
  completionDate: string | null;
  teamMembers: number;
  itemsVerified: number;
  daysAudit: number;
}

export type AuditFormData = {
  locationId: string;
  startDate: string;
  completionDate: string;
  teamMembers: string;
  itemsVerified: string;
};
