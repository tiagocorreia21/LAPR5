import { Service, Inject } from 'typedi';
import { AuditLog, AuditAction, FieldChange } from '../domain/audit/auditLog';
import { IAuditLogRepo } from '../repos/auditLogRepo';
import { Result } from '../core/logic/Result';

export interface IAuditLogInput {
  userId: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  changedFields: FieldChange[];
  success: boolean;
  errorMessage?: string;
  metadata?: Record<string, any>;
  correlationId?: string;
}

@Service()
export default class AuditLogService {
  constructor(@Inject('AuditLogRepo') private auditLogRepo: IAuditLogRepo) {}

  /**
   * Log an audit entry
   * US 4.1.8 - Records attempts and results of operations
   */
  public async log(input: IAuditLogInput): Promise<Result<void>> {
    try {
      const auditLogOrError = AuditLog.create({
        timestamp: new Date(),
        userId: input.userId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        changedFields: input.changedFields,
        success: input.success,
        errorMessage: input.errorMessage,
        metadata: input.metadata,
        correlationId: input.correlationId,
      });

      if (auditLogOrError.isFailure) {
        return Result.fail<void>(auditLogOrError.errorValue());
      }

      const auditLog = auditLogOrError.getValue();
      const saveResult = await this.auditLogRepo.save(auditLog);

      if (saveResult.isFailure) {
        // Log to console but don't fail the operation
        console.error('[AuditLogService] Failed to save audit log:', saveResult.errorValue());
        return Result.fail<void>(saveResult.errorValue());
      }

      return Result.ok<void>();
    } catch (error) {
      console.error('[AuditLogService] Error logging audit entry:', error);
      return Result.fail<void>('Failed to log audit entry: ' + error.message);
    }
  }

  /**
   * Get audit logs for a specific entity
   */
  public async getAuditLogsForEntity(entityType: string, entityId: string): Promise<Result<AuditLog[]>> {
    try {
      const logs = await this.auditLogRepo.findByEntityId(entityType, entityId);
      return Result.ok<AuditLog[]>(logs);
    } catch (error) {
      return Result.fail<AuditLog[]>('Failed to fetch audit logs: ' + error.message);
    }
  }
}
