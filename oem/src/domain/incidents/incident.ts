import { AggregateRoot } from '../../core/domain/AggregateRoot';
import { UniqueEntityID } from '../../core/domain/UniqueEntityID';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';
import { IncidentId } from './incidentId';
import { IncidentTypeId } from './incidentTypeId';
import { Identifier } from '../shared/identifier';
import { Description } from '../shared/description';
import { IncidentSeverity } from './incidentSeverity';
import { IncidentStatus } from './incidentStatus';
import IIncidentDTO from '../../dto/IIncidentDTO';

interface IncidentProps {
  identifier: Identifier;
  incidentTypeId: IncidentTypeId;
  startTime: Date;
  endTime?: Date;
  severity: IncidentSeverity;
  description: Description;
  responsibleUserId: string;
  status: IncidentStatus;
  affectedVVEs?: string[]; // Array of VVE identifiers
  affectsAllOngoing?: boolean;
  affectsUpcoming?: boolean;
  duration?: number; // in minutes, computed when resolved
}

export class Incident extends AggregateRoot<IncidentProps> {

  get id(): UniqueEntityID {
    return this._id;
  }

  get incidentId(): IncidentId {
    return IncidentId.create(this.id);
  }

  get identifier(): Identifier {
    return this.props.identifier;
  }

  get incidentTypeId(): IncidentTypeId {
    return this.props.incidentTypeId;
  }

  get startTime(): Date {
    return this.props.startTime;
  }

  get endTime(): Date | undefined {
    return this.props.endTime;
  }

  get severity(): IncidentSeverity {
    return this.props.severity;
  }

  get description(): Description {
    return this.props.description;
  }

  get responsibleUserId(): string {
    return this.props.responsibleUserId;
  }

  get status(): IncidentStatus {
    return this.props.status;
  }

  get affectedVVEs(): string[] | undefined {
    return this.props.affectedVVEs;
  }

  get affectsAllOngoing(): boolean {
    return this.props.affectsAllOngoing || false;
  }

  get affectsUpcoming(): boolean {
    return this.props.affectsUpcoming || false;
  }

  get duration(): number | undefined {
    return this.props.duration;
  }

  get isActive(): boolean {
    return this.props.status.value === 'ACTIVE';
  }

  get isResolved(): boolean {
    return this.props.status.value === 'RESOLVED';
  }

  private constructor(props: IncidentProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public updateDescription(description: string): Result<void> {
    const newDescription = Description.create(description);

    if (newDescription.isFailure) {
      return Result.fail<void>(newDescription.error);
    }

    this.props.description = newDescription.getValue();
    return Result.ok<void>();
  }

  public updateSeverity(severity: string): Result<void> {
    const newSeverity = IncidentSeverity.create(severity);

    if (newSeverity.isFailure) {
      return Result.fail<void>(newSeverity.error);
    }

    this.props.severity = newSeverity.getValue();
    return Result.ok<void>();
  }

  public resolve(endTime: Date): Result<void> {
    if (endTime <= this.props.startTime) {
      return Result.fail<void>('End time must be after start time');
    }

    this.props.endTime = endTime;
    this.props.status = IncidentStatus.create('RESOLVED').getValue();
    
    // Calculate duration in minutes
    const durationMs = endTime.getTime() - this.props.startTime.getTime();
    this.props.duration = Math.round(durationMs / (1000 * 60));

    return Result.ok<void>();
  }

  public reopen(): Result<void> {
    if (!this.isResolved) {
      return Result.fail<void>('Can only reopen resolved incidents');
    }

    this.props.endTime = undefined;
    this.props.duration = undefined;
    this.props.status = IncidentStatus.create('ACTIVE').getValue();

    return Result.ok<void>();
  }

  public addAffectedVVE(vveIdentifier: string): Result<void> {
    if (!this.props.affectedVVEs) {
      this.props.affectedVVEs = [];
    }

    if (this.props.affectedVVEs.includes(vveIdentifier)) {
      return Result.fail<void>('VVE already in affected list');
    }

    this.props.affectedVVEs.push(vveIdentifier);
    return Result.ok<void>();
  }

  public removeAffectedVVE(vveIdentifier: string): Result<void> {
    if (!this.props.affectedVVEs) {
      return Result.fail<void>('No affected VVEs to remove');
    }

    const index = this.props.affectedVVEs.indexOf(vveIdentifier);
    if (index === -1) {
      return Result.fail<void>('VVE not in affected list');
    }

    this.props.affectedVVEs.splice(index, 1);
    return Result.ok<void>();
  }

  public setAffectsAllOngoing(value: boolean): void {
    this.props.affectsAllOngoing = value;
  }

  public setAffectsUpcoming(value: boolean): void {
    this.props.affectsUpcoming = value;
  }

  public setAffectedVVEs(vveIdentifiers: string[]): void {
    this.props.affectedVVEs = vveIdentifiers;
  }

  public static create(incidentDTO: IIncidentDTO, id?: UniqueEntityID): Result<Incident> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: incidentDTO.incidentTypeId, argumentName: 'incidentTypeId' },
      { argument: incidentDTO.startTime, argumentName: 'startTime' },
      { argument: incidentDTO.severity, argumentName: 'severity' },
      { argument: incidentDTO.description, argumentName: 'description' },
      { argument: incidentDTO.responsibleUserId, argumentName: 'responsibleUserId' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<Incident>(guardResult.message);
    }

    const identifierOrError = Identifier.create(incidentDTO.identifier);
    if (identifierOrError.isFailure) {
      return Result.fail<Incident>(identifierOrError.error);
    }

    const descriptionOrError = Description.create(incidentDTO.description);
    if (descriptionOrError.isFailure) {
      return Result.fail<Incident>(descriptionOrError.error);
    }

    const severityOrError = IncidentSeverity.create(incidentDTO.severity);
    if (severityOrError.isFailure) {
      return Result.fail<Incident>(severityOrError.error);
    }

    const statusOrError = IncidentStatus.create(incidentDTO.status || 'ACTIVE');
    if (statusOrError.isFailure) {
      return Result.fail<Incident>(statusOrError.error);
    }

    const startTime = new Date(incidentDTO.startTime);
    let endTime: Date | undefined;
    let duration: number | undefined;

    if (incidentDTO.endTime) {
      endTime = new Date(incidentDTO.endTime);
      
      if (endTime <= startTime) {
        return Result.fail<Incident>('End time must be after start time');
      }

      // Calculate duration in minutes
      const durationMs = endTime.getTime() - startTime.getTime();
      duration = Math.round(durationMs / (1000 * 60));
    }

    const incident = new Incident(
      {
        identifier: identifierOrError.getValue(),
        incidentTypeId: IncidentTypeId.create(new UniqueEntityID(incidentDTO.incidentTypeId)),
        startTime,
        endTime,
        severity: severityOrError.getValue(),
        description: descriptionOrError.getValue(),
        responsibleUserId: incidentDTO.responsibleUserId,
        status: statusOrError.getValue(),
        affectedVVEs: incidentDTO.affectedVVEs || [],
        affectsAllOngoing: incidentDTO.affectsAllOngoing || false,
        affectsUpcoming: incidentDTO.affectsUpcoming || false,
        duration,
      },
      id
    );

    return Result.ok<Incident>(incident);
  }
}

