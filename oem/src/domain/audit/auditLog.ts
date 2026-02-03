import { AggregateRoot } from '../../core/domain/AggregateRoot';
import { UniqueEntityID } from '../../core/domain/UniqueEntityID';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

export enum AuditAction {
  BERTH_UPDATE = 'BERTH_UPDATE',
  VVE_CREATE = 'VVE_CREATE',
  VVE_UPDATE = 'VVE_UPDATE',
  VVE_COMPLETE = 'VVE_COMPLETE',
  VVE_DELETE = 'VVE_DELETE',
}

export interface FieldChange {
  field: string;
  oldValue: any;
  newValue: any;
}

interface AuditLogProps {
  timestamp: Date;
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

export class AuditLog extends AggregateRoot<AuditLogProps> {
  get id(): UniqueEntityID {
    return this._id;
  }

  get timestamp(): Date {
    return this.props.timestamp;
  }

  get userId(): string {
    return this.props.userId;
  }

  get action(): AuditAction {
    return this.props.action;
  }

  get entityType(): string {
    return this.props.entityType;
  }

  get entityId(): string {
    return this.props.entityId;
  }

  get changedFields(): FieldChange[] {
    return this.props.changedFields;
  }

  get success(): boolean {
    return this.props.success;
  }

  get errorMessage(): string | undefined {
    return this.props.errorMessage;
  }

  get metadata(): Record<string, any> | undefined {
    return this.props.metadata;
  }

  get correlationId(): string | undefined {
    return this.props.correlationId;
  }

  private constructor(props: AuditLogProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create(props: AuditLogProps, id?: UniqueEntityID): Result<AuditLog> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.timestamp, argumentName: 'timestamp' },
      { argument: props.userId, argumentName: 'userId' },
      { argument: props.action, argumentName: 'action' },
      { argument: props.entityType, argumentName: 'entityType' },
      { argument: props.entityId, argumentName: 'entityId' },
      { argument: props.changedFields, argumentName: 'changedFields' },
      { argument: props.success, argumentName: 'success' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<AuditLog>(guardResult.message!);
    }

    const auditLog = new AuditLog(
      {
        ...props,
        timestamp: props.timestamp || new Date(),
      },
      id,
    );

    return Result.ok<AuditLog>(auditLog);
  }
}
