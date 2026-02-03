import { Repo } from '../../core/infra/Repo';
import { OperationPlan } from '../../domain/OperationPlan/operationPlan';
import { Result } from '../../core/logic/Result';

export default interface IOperationPlanRepo extends Repo<OperationPlan> {
  save(operationPlan: OperationPlan): Promise<OperationPlan>;
  saveMultiple(operationPlans: OperationPlan[]): Promise<OperationPlan[]>;
  findByPlanId(planId: string): Promise<OperationPlan | null>;
  findByVVNId(vvnId: string): Promise<OperationPlan | null>;
  findByDay(targetDay: Date, vvnIds?: string[]): Promise<OperationPlan[]>;
  findByDateRange(from: Date, to: Date, vvnIds?: string[]): Promise<OperationPlan[]>;
  deleteByDay(targetDay: Date): Promise<number>;
  existsForDay(targetDay: Date): Promise<boolean>;
  findAll(): Promise<OperationPlan[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<OperationPlan[]>;
}

