import { Repo } from '../../core/infra/Repo';
import { VesselVisitExecution } from '../../domain/vessel-visit-execution/vesselVisitExecution';

export default interface IVesselVisitExecutionRepo extends Repo<VesselVisitExecution> {
  save(vve: VesselVisitExecution): Promise<VesselVisitExecution>;
  findByIdentifier(identifier: string): Promise<VesselVisitExecution>;
  findByVvnId(vvnId: string): Promise<VesselVisitExecution>;
  findAll(): Promise<VesselVisitExecution[]>;
  delete(identifier: string): Promise<void>;
}
