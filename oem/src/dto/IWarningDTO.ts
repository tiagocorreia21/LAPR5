/**
 * DTO for warnings attached to entities (e.g., VesselVisitExecution)
 * US 4.1.8 - Dock mismatch warnings
 */
export interface IWarningDTO {
  id: string;
  type: 'DOCK_MISMATCH' | 'DELAY' | 'OTHER';
  message: string;
  timestamp: string; // ISO 8601 timestamp
  createdBy: string;
}
