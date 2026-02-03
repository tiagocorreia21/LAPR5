import { ValueObject } from '../../core/domain/ValueObject';

interface ActualDepartureTimeProps {
  timestamp: Date;
  [key: string]: unknown;
}

export class ActualDepartureTime extends ValueObject<ActualDepartureTimeProps> {
  get timestamp(): Date {
    return this.props.timestamp;
  }

  constructor(timestamp: Date) {
    super({ timestamp });
  }
}
