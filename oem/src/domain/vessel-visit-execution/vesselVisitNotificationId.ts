import { ValueObject } from '../../core/domain/ValueObject';

interface VesselVisitNotificationIDProps {
  vvnId: string;
  [key: string]: unknown;
}

export class VesselVisitNotificationID extends ValueObject<VesselVisitNotificationIDProps> {
  get vvnId(): string {
    return this.props.vvnId;
  }
  constructor(vvnId: string) {
    super({ vvnId });
  }
}
