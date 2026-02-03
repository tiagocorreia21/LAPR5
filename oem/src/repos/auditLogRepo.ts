import { Service, Inject } from 'typedi';
import { Document, Model } from 'mongoose';
import { AuditLog } from '../domain/audit/auditLog';
import { IAuditLogPersistence } from '../dataschema/IAuditLogPersistence';
import { AuditLogMap } from '../mappers/AuditLogMap';
import { Result } from '../core/logic/Result';

export interface IAuditLogRepo {
  save(auditLog: AuditLog): Promise<Result<AuditLog>>;
  findByEntityId(entityType: string, entityId: string): Promise<AuditLog[]>;
  findByUserId(userId: string): Promise<AuditLog[]>;
}

@Service()
class AuditLogRepo implements IAuditLogRepo {
  constructor(
    @Inject('auditLogSchema')
    private auditLogSchema: Model<IAuditLogPersistence & Document>
  ) {}

  public async save(auditLog: AuditLog): Promise<Result<AuditLog>> {
    try {
      const rawAuditLog: any = AuditLogMap.toPersistence(auditLog);
      const auditLogCreated = await this.auditLogSchema.create(rawAuditLog);
      const savedAuditLog = AuditLogMap.toDomain(auditLogCreated);
      return Result.ok<AuditLog>(savedAuditLog);
    } catch (err: any) {
      return Result.fail<AuditLog>('Failed to save audit log: ' + err.message);
    }
  }

  public async findByEntityId(entityType: string, entityId: string): Promise<AuditLog[]> {
    const query = { entityType, entityId };
    const auditLogRecords = await this.auditLogSchema.find(query).sort({ timestamp: -1 }).exec();
    return auditLogRecords
      .map((record) => AuditLogMap.toDomain(record))
      .filter((log) => log !== null) as AuditLog[];
  }

  public async findByUserId(userId: string): Promise<AuditLog[]> {
    const query = { userId };
    const auditLogRecords = await this.auditLogSchema.find(query).sort({ timestamp: -1 }).exec();
    return auditLogRecords
      .map((record) => AuditLogMap.toDomain(record))
      .filter((log) => log !== null) as AuditLog[];
  }
}

export default AuditLogRepo;
