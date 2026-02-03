import { ValueObject } from '../../core/domain/ValueObject';

interface ActualUnberthTimeProps {
  timestamp: Date;
  [key: string]: unknown;
}

export class ActualUnberthTime extends ValueObject<ActualUnberthTimeProps> {
  get timestamp(): Date {
    return this.props.timestamp;
  }

  constructor(timestamp: Date) {
    super({ timestamp });
  }
}
