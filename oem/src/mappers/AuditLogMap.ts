import { Mapper } from '../core/infra/Mapper';
import { AuditLog, AuditAction } from '../domain/audit/auditLog';
import { IAuditLogPersistence } from '../dataschema/IAuditLogPersistence';
import { IAuditLogDTO } from '../dto/IAuditLogDTO';
import { UniqueEntityID } from '../core/domain/UniqueEntityID';

export class AuditLogMap implements Mapper<AuditLog> {
  public static toDTO(auditLog: AuditLog): IAuditLogDTO {
    return {
      id: auditLog.id.toString(),
      timestamp: auditLog.timestamp.toISOString(),
      userId: auditLog.userId,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      changedFields: auditLog.changedFields,
      success: auditLog.success,
      errorMessage: auditLog.errorMessage,
      metadata: auditLog.metadata,
      correlationId: auditLog.correlationId,
    };
  }

  public static toDomain(raw: IAuditLogPersistence): AuditLog {
    const auditLogOrError = AuditLog.create(
      {
        timestamp: raw.timestamp,
        userId: raw.userId,
        action: raw.action as AuditAction,
        entityType: raw.entityType,
        entityId: raw.entityId,
        changedFields: raw.changedFields,
        success: raw.success,
        errorMessage: raw.errorMessage,
        metadata: raw.metadata,
        correlationId: raw.correlationId,
      },
      new UniqueEntityID(raw._id),
    );

    return auditLogOrError.isSuccess ? auditLogOrError.getValue() : null;
  }

  public static toPersistence(auditLog: AuditLog): IAuditLogPersistence {
    return {
      _id: auditLog.id.toString(),
      timestamp: auditLog.timestamp,
      userId: auditLog.userId,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      changedFields: auditLog.changedFields,
      success: auditLog.success,
      errorMessage: auditLog.errorMessage,
      metadata: auditLog.metadata,
      correlationId: auditLog.correlationId,
    };
  }
}
