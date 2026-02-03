/**
 * Persistence schema for audit logs
 * US 4.1.8 - Audit trail for operations
 */
export interface IAuditLogPersistence {
  _id: string;
  timestamp: Date;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  changedFields: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  success: boolean;
  errorMessage?: string;
  metadata?: any;
  correlationId?: string;
}
