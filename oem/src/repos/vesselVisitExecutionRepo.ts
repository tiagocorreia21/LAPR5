import { Service, Inject } from 'typedi';
import IVesselVisitExecutionRepo from '../services/IRepos/IVesselVisitExecutionRepo';
import { VesselVisitExecution } from '../domain/vessel-visit-execution/vesselVisitExecution';
import { VesselVisitExecutionMap } from '../mappers/VesselVisitExecutionMap';
import { Document, FilterQuery, Model } from 'mongoose';
import { IVesselVisitExecutionPersistence } from '../dataschema/IVesselVisitExecutionPersistence';

@Service()
export default class VesselVisitExecutionRepo implements IVesselVisitExecutionRepo {
  constructor(
    @Inject('vesselVisitExecutionSchema')
    private schema: Model<IVesselVisitExecutionPersistence & Document>,
  ) {}

  public async exists(vve: VesselVisitExecution): Promise<boolean> {
    const query = { _id: vve.id.toString() };
    const doc = await this.schema.findOne(query as FilterQuery<IVesselVisitExecutionPersistence & Document>);
    return !!doc;
  }

  public async save(vve: VesselVisitExecution): Promise<VesselVisitExecution> {
    const query = { identifier: vve.identifier.value };
    const doc = await this.schema.findOne(query);

    try {
      if (doc === null) {
        const raw = VesselVisitExecutionMap.toPersistence(vve);
        const created = await this.schema.create(raw);
        return VesselVisitExecutionMap.toDomain(created);
      } else {
        const raw = VesselVisitExecutionMap.toPersistence(vve);
        await this.schema.updateOne(query, raw);
        return vve;
      }
    } catch (err) {
      throw err;
    }
  }

  public async findByIdentifier(identifier: string): Promise<VesselVisitExecution> {
    const query = { identifier };
    const doc = await this.schema.findOne(query as FilterQuery<IVesselVisitExecutionPersistence & Document>);
    return doc ? VesselVisitExecutionMap.toDomain(doc) : null;
  }

  public async findByVvnId(vvnId: string): Promise<VesselVisitExecution> {
    const query = { vvnId };
    const doc = await this.schema.findOne(query as FilterQuery<IVesselVisitExecutionPersistence & Document>);
    return doc ? VesselVisitExecutionMap.toDomain(doc) : null;
  }

  public async findAll(): Promise<VesselVisitExecution[]> {
    const docs = await this.schema.find({});
    return docs.map(doc => VesselVisitExecutionMap.toDomain(doc));
  }

  public async delete(identifier: string): Promise<void> {
    await this.schema.deleteOne({ identifier });
  }
}
