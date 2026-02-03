import { Service, Inject } from 'typedi';
import { Document, Model } from 'mongoose';
import IOperationPlanRepo from '../services/IRepos/IOperationPlanRepo';
import { OperationPlan } from '../domain/OperationPlan/operationPlan';
import { OperationPlanMap } from '../mappers/OperationPlanMap';
import { IOperationPlanPersistence } from '../dataschema/IOperationPlanPersistence';

@Service()
export default class OperationPlanRepo implements IOperationPlanRepo {

  constructor(
    @Inject('operationPlanSchema') private operationPlanSchema: Model<IOperationPlanPersistence & Document>,
  ) {}

  public async exists(operationPlan: OperationPlan): Promise<boolean> {
    const planId = operationPlan.planId;
    const dbOperationPlan = await this.operationPlanSchema.findOne({ _id: planId });
    return !!dbOperationPlan;
  }

  public async save(operationPlan: OperationPlan): Promise<OperationPlan> {
    const raw = OperationPlanMap.toPersistence(operationPlan);

    try {
      // Check if plan already exists
      const exists = await this.exists(operationPlan);

      if (exists) {
        // Update existing plan
        await this.operationPlanSchema.findByIdAndUpdate(
          { _id: raw._id },
          { $set: raw },
          { new: true }
        );
      } else {
        // Create new plan
        await this.operationPlanSchema.create(raw);
      }

      return operationPlan;
    } catch (err) {
      throw new Error(`Failed to save operation plan: ${err.message}`);
    }
  }

  public async saveMultiple(operationPlans: OperationPlan[]): Promise<OperationPlan[]> {
    const rawPlans = operationPlans.map(plan => OperationPlanMap.toPersistence(plan));

    try {
      // Use bulkWrite for efficient batch operations
      const bulkOps = rawPlans.map(raw => ({
        replaceOne: {
          filter: { _id: raw._id },
          replacement: raw,
          upsert: true
        }
      }));

      await this.operationPlanSchema.bulkWrite(bulkOps);
      return operationPlans;
    } catch (err) {
      throw new Error(`Failed to save multiple operation plans: ${err.message}`);
    }
  }

  public async findByPlanId(planId: string): Promise<OperationPlan | null> {
    const planDocument = await this.operationPlanSchema.findOne({ _id: planId });

    if (!planDocument) {
      return null;
    }

    return OperationPlanMap.toDomain(planDocument);
  }

  public async findByVVNId(vvnId: string): Promise<OperationPlan | null> {
    const planDocument = await this.operationPlanSchema.findOne({ vvnId: vvnId });

    if (!planDocument) {
      return null;
    }

    return OperationPlanMap.toDomain(planDocument);
  }

  public async findByDay(targetDay: Date, vvnIds?: string[]): Promise<OperationPlan[]> {
    // Normalize to date only (remove time component)
    const startOfDay = new Date(targetDay.toISOString().split('T')[0]);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const query: any = {
      targetDay: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    };

    // Add vessel filter if provided (match any of the vvnIds)
    if (vvnIds && vvnIds.length > 0) {
      query.vvnId = { $in: vvnIds };
    }

    const planDocuments = await this.operationPlanSchema.find(query);

    return planDocuments
      .map(doc => OperationPlanMap.toDomain(doc))
      .filter(plan => plan !== null) as OperationPlan[];
  }

  public async findByDateRange(from: Date, to: Date, vvnIds?: string[]): Promise<OperationPlan[]> {
    console.log(`[OperationPlanRepo] Query date range: ${from.toISOString()} to ${to.toISOString()}${vvnIds ? ` (${vvnIds.length} vvnIds)` : ''}`);

    const query: any = {
      targetDay: {
        $gte: from,
        $lte: to
      }
    };

    // Add vessel filter if provided (match any of the vvnIds)
    if (vvnIds && vvnIds.length > 0) {
      query.vvnId = { $in: vvnIds };
    }

    const planDocuments = await this.operationPlanSchema.find(query).sort({ targetDay: 1 });

    console.log(`[OperationPlanRepo] Found ${planDocuments.length} documents in range`);

    const domainPlans = planDocuments
      .map(doc => OperationPlanMap.toDomain(doc))
      .filter(plan => plan !== null) as OperationPlan[];

    console.log(`[OperationPlanRepo] Mapped to ${domainPlans.length} domain objects`);

    return domainPlans;
  }

  public async deleteByDay(targetDay: Date): Promise<number> {
    // Normalize to date only (remove time component)
    const startOfDay = new Date(targetDay.toISOString().split('T')[0]);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const result = await this.operationPlanSchema.deleteMany({
      targetDay: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    });

    return result.deletedCount || 0;
  }

  public async existsForDay(targetDay: Date): Promise<boolean> {
    // Normalize to date only (remove time component)
    const startOfDay = new Date(targetDay.toISOString().split('T')[0]);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const count = await this.operationPlanSchema.countDocuments({
      targetDay: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    });

    return count > 0;
  }

  public async findAll(): Promise<OperationPlan[]> {
    const planDocuments = await this.operationPlanSchema.find();

    return planDocuments
      .map(doc => OperationPlanMap.toDomain(doc))
      .filter(plan => plan !== null) as OperationPlan[];
  }
}

