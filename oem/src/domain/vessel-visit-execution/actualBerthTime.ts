import { ValueObject } from '../../core/domain/ValueObject';

interface ActualBerthTimeProps {
  timestamp: Date;
  [key: string]: unknown;
}

export class ActualBerthTime extends ValueObject<ActualBerthTimeProps> {
  get timestamp(): Date {
    return this.props.timestamp;
  }

  constructor(timestamp: Date) {
    super({ timestamp });
  }
}
