import { ValueObject } from '../../core/domain/ValueObject';

interface ActualArrivalTimeProps {
  timestamp: Date;
  [key: string]: unknown;
}

export class ActualArrivalTime extends ValueObject<ActualArrivalTimeProps> {
  get timestamp(): Date {
    return this.props.timestamp;
  }

  constructor(timestamp: Date) {
    super({ timestamp });
  }
}
