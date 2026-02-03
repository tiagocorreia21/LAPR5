import { Result } from '../../core/logic/Result';
import { IVesselVisitNotificationDTO, IVVNQueryParams } from '../../dto/IVesselVisitNotificationDTO';

export default interface IVesselVisitNotificationService {
  getVesselVisitNotifications(params?: IVVNQueryParams): Promise<Result<IVesselVisitNotificationDTO[]>>;
  getVesselVisitNotificationById(id: string): Promise<Result<IVesselVisitNotificationDTO>>;
}
