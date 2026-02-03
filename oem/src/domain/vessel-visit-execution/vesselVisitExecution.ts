import { AggregateRoot } from '../../core/domain/AggregateRoot';
import { UniqueEntityID } from '../../core/domain/UniqueEntityID';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';
import { ExecutionStatus } from './executionStatus';
import { ActualArrivalTime } from './actualArrivalTime';
import { ActualBerthTime } from './actualBerthTime';
import { ActualUnberthTime } from './actualUnberthTime';
import { ActualDepartureTime } from './actualDepartureTime';
import { VesselVisitNotificationID } from './vesselVisitNotificationId';
import { Identifier } from '../shared/identifier';
import { TotalTurnaroundTime } from './totalTurnaroundTime';
import { BerthOccupancyTime } from './berthOccupancyTime';
import { WaitingTimeForBerthing } from './waitingTimeForBerthing';
import { ArrivalDelay } from './arrivalDelay';
import { DepartureDelay } from './departureDelay';
import { OperationDelays } from './operationDelays';
import { ExecutedOperation } from './executedOperation';
import { ComplementaryTask } from '../complementary_tasks/complementaryTask';
import { Warning } from '../shared/warning';

interface VesselVisitExecutionProps {
  identifier: Identifier;
  status: ExecutionStatus;
  vesselIdentifier: string;
  creatorUserId: string;
  actualArrivalTime?: ActualArrivalTime;
  actualBerthTime?: ActualBerthTime;
  actualUnberthTime?: ActualUnberthTime;
  actualDepartureTime?: ActualDepartureTime;
  totalTurnaroundTime?: TotalTurnaroundTime;
  berthOccupancyTime?: BerthOccupancyTime;
  waitingTimeForBerthing?: WaitingTimeForBerthing;
  arrivalDelay?: ArrivalDelay;
  departureDelay?: DepartureDelay;
  operationDelays?: OperationDelays;
  vvnId?: VesselVisitNotificationID;
  operationPlanIdentifier?: string;
  // Vessel information (for US 4.1.5 - Missing Operation Plans display)
  vesselName?: string;
  vesselType?: string;
  vesselIMO?: string;
  cargo?: string;
  agent?: string;
  assignedDock?: string;
  // US 4.1.9 - Executed operations tracking
  executedOperations?: ExecutedOperation[];
  // Complementary tasks list
  complementaryTasks?: ComplementaryTask[];
  // US 4.1.8 - Berthing information and warnings
  actualDockId?: string;
  plannedDockId?: string; // Snapshot from Operation Plan at VVE creation
  warnings?: Warning[];
}

export class VesselVisitExecution extends AggregateRoot<VesselVisitExecutionProps> {
  get id(): UniqueEntityID {
    return this._id;
  }
  get identifier(): Identifier {
    return this.props.identifier;
  }
  get vesselIdentifier(): string {
    return this.props.vesselIdentifier;
  }
  get creatorUserId(): string {
    return this.props.creatorUserId;
  }
  get status(): ExecutionStatus {
    return this.props.status;
  }
  get actualArrivalTime(): ActualArrivalTime | undefined {
    return this.props.actualArrivalTime;
  }
  get actualBerthTime(): ActualBerthTime | undefined {
    return this.props.actualBerthTime;
  }
  get actualUnberthTime(): ActualUnberthTime | undefined {
    return this.props.actualUnberthTime;
  }
  get actualDepartureTime(): ActualDepartureTime | undefined {
    return this.props.actualDepartureTime;
  }
  get totalTurnaroundTime(): TotalTurnaroundTime | undefined {
    return this.props.totalTurnaroundTime;
  }
  get berthOccupancyTime(): BerthOccupancyTime | undefined {
    return this.props.berthOccupancyTime;
  }
  get waitingTimeForBerthing(): WaitingTimeForBerthing | undefined {
    return this.props.waitingTimeForBerthing;
  }
  get arrivalDelay(): ArrivalDelay | undefined {
    return this.props.arrivalDelay;
  }
  get departureDelay(): DepartureDelay | undefined {
    return this.props.departureDelay;
  }
  get operationDelays(): OperationDelays | undefined {
    return this.props.operationDelays;
  }
  get vvnId(): VesselVisitNotificationID | undefined {
    return this.props.vvnId;
  }
  get operationPlanIdentifier(): string | undefined {
    return this.props.operationPlanIdentifier;
  }
  get vesselName(): string | undefined {
    return this.props.vesselName;
  }
  get vesselType(): string | undefined {
    return this.props.vesselType;
  }
  get vesselIMO(): string | undefined {
    return this.props.vesselIMO;
  }
  get cargo(): string | undefined {
    return this.props.cargo;
  }
  get agent(): string | undefined {
    return this.props.agent;
  }
  get assignedDock(): string | undefined {
    return this.props.assignedDock;
  }
  get executedOperations(): ExecutedOperation[] | undefined {
    return this.props.executedOperations;
  }
  get complementaryTasks(): ComplementaryTask[] | undefined {
    return this.props.complementaryTasks;
  }

  get actualDockId(): string | undefined {
    return this.props.actualDockId;
  }

  get plannedDockId(): string | undefined {
    return this.props.plannedDockId;
  }

  get warnings(): Warning[] | undefined {
    return this.props.warnings;
  }

  private constructor(props: VesselVisitExecutionProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create(props: VesselVisitExecutionProps, id?: UniqueEntityID): Result<VesselVisitExecution> {
    const guard = Guard.againstNullOrUndefinedBulk([
      { argument: props.identifier, argumentName: 'identifier' },
      { argument: props.status, argumentName: 'status' },
      { argument: props.vesselIdentifier, argumentName: 'vesselIdentifier' },
      { argument: props.creatorUserId, argumentName: 'creatorUserId' }
    ]);
    if (!guard.succeeded) {
      console.error(`[VesselVisitExecution] Validation failed: ${guard.message}`);
      return Result.fail<VesselVisitExecution>(guard.message!);
    }
    const vve = new VesselVisitExecution(props, id);
    return Result.ok<VesselVisitExecution>(vve);
  }

  /**
   * US 4.1.8 - Update berthing information
   */
  public updateBerthing(actualBerthTime: ActualBerthTime, actualDockId: string): void {
    this.props.actualBerthTime = actualBerthTime;
    this.props.actualDockId = actualDockId;
  }

  /**
   * US 4.1.8 - Add a warning to the VVE
   */
  public addWarning(warning: Warning): void {
    if (!this.props.warnings) {
      this.props.warnings = [];
    }
    this.props.warnings.push(warning);
  }
}
