import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { TotalTurnaroundTime } from './totalTurnaroundTime';
import { BerthOccupancyTime } from './berthOccupancyTime';
import { WaitingTimeForBerthing } from './waitingTimeForBerthing';
import { ArrivalDelay } from './arrivalDelay';
import { DepartureDelay } from './departureDelay';
import { OperationDelays } from './operationDelays';

interface ExecutionMetricsProps {
  totalTurnaroundTime?: TotalTurnaroundTime;
  berthOccupancyTime?: BerthOccupancyTime;
  waitingTimeForBerthing?: WaitingTimeForBerthing;
  arrivalDelay?: ArrivalDelay;
  departureDelay?: DepartureDelay;
  operationDelays?: OperationDelays;
}

export class ExecutionMetrics extends ValueObject<ExecutionMetricsProps> {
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

  private constructor(props: ExecutionMetricsProps) {
    super(props);
  }

  public static create(props: ExecutionMetricsProps): Result<ExecutionMetrics> {
    return Result.ok<ExecutionMetrics>(new ExecutionMetrics(props));
  }
}
