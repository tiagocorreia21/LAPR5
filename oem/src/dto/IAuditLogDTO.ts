/**
 * DTO for audit log entries
 * US 4.1.8 - Audit trail for berthing updates
 */
export interface IFieldChangeDTO {
  field: string;
  oldValue: any;
  newValue: any;
}

export interface IAuditLogDTO {
  id: string;
  timestamp: string; // ISO 8601 timestamp
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  changedFields: IFieldChangeDTO[];
  success: boolean;
  errorMessage?: string;
  metadata?: Record<string, any>;
  correlationId?: string;
}
