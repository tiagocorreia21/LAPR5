import {OperationPlan} from '../domain/OperationPlan/operationPlan';
import {PlannedOperation} from '../domain/OperationPlan/plannedOperation';
import {PlanStatus} from '../domain/OperationPlan/planStatus';
import {TaskType} from '../domain/OperationPlan/taskType';

import {IOperationPlanPersistence} from "../dataschema/IOperationPlanPersistence";
import {UniqueEntityID} from "../core/domain/UniqueEntityID";
import {
    IOperationPlanDTO,
    IPlannedOperationDTO
} from "../dto/IOperationPlanDTO";
import {Mapper} from "../core/infra/Mapper";

export class OperationPlanMap implements Mapper<OperationPlan> {

    public static toDTO(operationPlan: OperationPlan): IOperationPlanDTO {
        return {
            planId: operationPlan.planId,
            vvnId: operationPlan.vvnId,
            targetDay: operationPlan.targetDay.toISOString().split('T')[0],
            dockId: operationPlan.dockId,
            status: operationPlan.status,
            createdAt: operationPlan.createdAt.toISOString(),
            createdBy: operationPlan.createdBy,
            algorithmUsed: operationPlan.algorithmUsed,
            plannedStart: operationPlan.plannedStart.toISOString(),
            plannedEnd: operationPlan.plannedEnd.toISOString(),
            totalOperations: operationPlan.totalOperations,
            operations: operationPlan.operations.map(op => this.plannedOperationToDTO(op))
        };
    }

    public static plannedOperationToDTO(operation: PlannedOperation): IPlannedOperationDTO {
        return {
            sequenceNumber: operation.sequenceNumber,
            taskType: operation.taskType,
            plannedStart: operation.plannedStart.toISOString(),
            plannedEnd: operation.plannedEnd.toISOString(),
            assignedResources: operation.assignedResources,
            notes: operation.notes
        };
    }

    public static toDomain(raw: IOperationPlanPersistence): OperationPlan | null {
        try {
            // Map planned operations
            const operations: PlannedOperation[] = [];
            for (const opRaw of raw.operations) {
                const operationResult = PlannedOperation.create({
                    sequenceNumber: opRaw.sequenceNumber,
                    taskType: opRaw.taskType as TaskType,
                    plannedStart: new Date(opRaw.plannedStart),
                    plannedEnd: new Date(opRaw.plannedEnd),
                    assignedResources: opRaw.assignedResources,
                    notes: opRaw.notes
                });

                if (operationResult.isFailure) {
                    console.error(`Failed to map operation: ${operationResult.error}`);
                    return null;
                }

                operations.push(operationResult.getValue());
            }

            // Create operation plan
            const operationPlanResult = OperationPlan.create(
                {
                    vvnId: raw.vvnId,
                    targetDay: new Date(raw.targetDay),
                    dockId: raw.dockId,
                    status: raw.status as PlanStatus,
                    createdAt: new Date(raw.createdAt),
                    createdBy: raw.createdBy,
                    algorithmUsed: raw.algorithmUsed,
                    plannedStart: new Date(raw.plannedStart),
                    plannedEnd: new Date(raw.plannedEnd),
                    totalOperations: raw.totalOperations,
                    operations: operations
                },
                new UniqueEntityID(raw._id)
            );

            if (operationPlanResult.isFailure) {
                console.error(`Failed to create operation plan: ${operationPlanResult.error}`);
                return null;
            }

            return operationPlanResult.getValue();
        } catch (error) {
            console.error(`Error mapping operation plan to domain:`, error);
            return null;
        }
    }

    public static toPersistence(operationPlan: OperationPlan): IOperationPlanPersistence {
        return {
            _id: operationPlan.planId,
            vvnId: operationPlan.vvnId,
            targetDay: operationPlan.targetDay,
            dockId: operationPlan.dockId,
            status: operationPlan.status,
            createdAt: operationPlan.createdAt,
            createdBy: operationPlan.createdBy,
            algorithmUsed: operationPlan.algorithmUsed,
            plannedStart: operationPlan.plannedStart,
            plannedEnd: operationPlan.plannedEnd,
            totalOperations: operationPlan.totalOperations,
            operations: operationPlan.operations.map(op => ({
                sequenceNumber: op.sequenceNumber,
                taskType: op.taskType,
                plannedStart: op.plannedStart,
                plannedEnd: op.plannedEnd,
                assignedResources: op.assignedResources,
                notes: op.notes
            }))
        };
    }
}

