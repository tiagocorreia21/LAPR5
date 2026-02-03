import { Mapper } from '../core/infra/Mapper';
import { Document } from 'mongoose';
import { IVesselVisitExecutionPersistence } from '../dataschema/IVesselVisitExecutionPersistence';
import { IVesselVisitExecutionDTO } from '../dto/IVesselVisitExecutionDTO';
import { VesselVisitExecution } from '../domain/vessel-visit-execution/vesselVisitExecution';
import { UniqueEntityID } from '../core/domain/UniqueEntityID';
import { VesselVisitNotificationID } from '../domain/vessel-visit-execution/vesselVisitNotificationId';
import { ActualArrivalTime } from '../domain/vessel-visit-execution/actualArrivalTime';
import { ActualBerthTime } from '../domain/vessel-visit-execution/actualBerthTime';
import { ActualUnberthTime } from '../domain/vessel-visit-execution/actualUnberthTime';
import { ActualDepartureTime } from '../domain/vessel-visit-execution/actualDepartureTime';
import { ExecutionStatus } from '../domain/vessel-visit-execution/executionStatus';
import { Identifier } from '../domain/shared/identifier';
import { TotalTurnaroundTime } from '../domain/vessel-visit-execution/totalTurnaroundTime';
import { BerthOccupancyTime } from '../domain/vessel-visit-execution/berthOccupancyTime';
import { WaitingTimeForBerthing } from '../domain/vessel-visit-execution/waitingTimeForBerthing';
import { ArrivalDelay } from '../domain/vessel-visit-execution/arrivalDelay';
import { DepartureDelay } from '../domain/vessel-visit-execution/departureDelay';
import { OperationDelays } from '../domain/vessel-visit-execution/operationDelays';
import { ExecutedOperationMap } from './ExecutedOperationMap';
import { ComplementaryTaskMap } from './ComplementaryTaskMap';
import { Warning, WarningType } from '../domain/shared/warning';

export class VesselVisitExecutionMap extends Mapper<VesselVisitExecution> {
  public static toDTO(vve: VesselVisitExecution): IVesselVisitExecutionDTO {
    return {
      identifier: vve.props.identifier.value,
      vvnId: vve.vvnId?.vvnId,
      vesselIdentifier: vve.vesselIdentifier,
      creatorUserId: vve.creatorUserId,
      operationPlanIdentifier: vve.operationPlanIdentifier,
      actualArrival: vve.actualArrivalTime?.timestamp?.toISOString(),
      actualBerth: vve.actualBerthTime?.timestamp?.toISOString(),
      actualUnberth: vve.actualUnberthTime?.timestamp?.toISOString(),
      actualDeparture: vve.actualDepartureTime?.timestamp?.toISOString(),
      status: vve.status,
      totalTurnaroundTime: vve.totalTurnaroundTime?.value,
      berthOccupancyTime: vve.berthOccupancyTime?.value,
      waitingTimeForBerthing: vve.waitingTimeForBerthing?.value,
      arrivalDelay: vve.arrivalDelay?.value,
      departureDelay: vve.departureDelay?.value,
      operationDelays: vve.operationDelays?.value,
      // Vessel information
      vesselName: vve.vesselName,
      vesselType: vve.vesselType,
      vesselIMO: vve.vesselIMO,
      cargo: vve.cargo,
      agent: vve.agent,
      assignedDock: vve.assignedDock,
      // Executed operations
      executedOperations: vve.executedOperations?.map(op => ExecutedOperationMap.toDTO(op)),
      // Complementary tasks list - map each ComplementaryTask to DTO
      complementaryTasks: vve.complementaryTasks?.map(task => ComplementaryTaskMap.toDTO(task)),
      // US 4.1.8 - Berthing information and warnings
      actualDockId: vve.actualDockId,
      plannedDockId: vve.plannedDockId,
      warnings: vve.warnings?.map(w => ({
        id: w.id,
        type: w.type as 'DOCK_MISMATCH' | 'DELAY' | 'OTHER',
        message: w.message,
        timestamp: w.timestamp.toISOString(),
        createdBy: w.createdBy,
      })),
    } as IVesselVisitExecutionDTO;
  }

  public static toDomain(raw: Document & IVesselVisitExecutionPersistence): VesselVisitExecution {
    const identifierOrError = Identifier.create(raw.identifier);
    if (identifierOrError.isFailure) {
      console.log(identifierOrError.error);
      return null;
    }

    const vveOrError = VesselVisitExecution.create(
      {
        identifier: identifierOrError.getValue(),
        vvnId: raw.vvnId ? new VesselVisitNotificationID(raw.vvnId) : undefined,
        vesselIdentifier: raw.vesselIdentifier,
        creatorUserId: raw.creatorUserId,
        operationPlanIdentifier: raw.operationPlanIdentifier,
        actualArrivalTime: raw.actualArrival ? new ActualArrivalTime(raw.actualArrival) : undefined,
        actualBerthTime: raw.actualBerth ? new ActualBerthTime(raw.actualBerth) : undefined,
        actualUnberthTime: raw.actualUnberth ? new ActualUnberthTime(raw.actualUnberth) : undefined,
        actualDepartureTime: raw.actualDeparture ? new ActualDepartureTime(raw.actualDeparture) : undefined,
        status: raw.status as ExecutionStatus,
        totalTurnaroundTime: raw.totalTurnaroundTime !== undefined
          ? TotalTurnaroundTime.create(raw.totalTurnaroundTime).getValue()
          : undefined,
        berthOccupancyTime: raw.berthOccupancyTime !== undefined
          ? BerthOccupancyTime.create(raw.berthOccupancyTime).getValue()
          : undefined,
        waitingTimeForBerthing: raw.waitingTimeForBerthing !== undefined
          ? WaitingTimeForBerthing.create(raw.waitingTimeForBerthing).getValue()
          : undefined,
        arrivalDelay: raw.arrivalDelay !== undefined
          ? ArrivalDelay.create(raw.arrivalDelay).getValue()
          : undefined,
        departureDelay: raw.departureDelay !== undefined
          ? DepartureDelay.create(raw.departureDelay).getValue()
          : undefined,
        operationDelays: raw.operationDelays !== undefined
          ? OperationDelays.create(raw.operationDelays).getValue()
          : undefined,
        // Vessel information
        vesselName: raw.vesselName,
        vesselType: raw.vesselType,
        vesselIMO: raw.vesselIMO,
        cargo: raw.cargo,
        agent: raw.agent,
        assignedDock: raw.assignedDock,
        // Executed operations
        executedOperations: (raw as any).executedOperations?.map((op: any) => ExecutedOperationMap.toDomainFromPersistence(op)),
        // Complementary tasks list - map each persisted task to domain
        complementaryTasks: raw.complementaryTasks?.map(task => ComplementaryTaskMap.toDomain(task)).filter(task => task !== null),
        // US 4.1.8 - Berthing information and warnings
        actualDockId: raw.actualDockId,
        plannedDockId: raw.plannedDockId,
        warnings: raw.warnings?.map(w => Warning.createFromPersistence({
          id: w.id,
          type: w.type as WarningType,
          message: w.message,
          timestamp: w.timestamp,
          createdBy: w.createdBy,
        }).getValue()).filter(w => w !== null),
      },
      new UniqueEntityID((raw as IVesselVisitExecutionPersistence)._id),
    );

    vveOrError.isFailure ? console.log(vveOrError.error) : '';
    return vveOrError.isSuccess ? vveOrError.getValue() : null;
  }

  public static toPersistence(vve: VesselVisitExecution): Partial<IVesselVisitExecutionPersistence> {
    return {
      identifier: vve.props.identifier.value,
      vvnId: vve.vvnId?.vvnId,
      vesselIdentifier: vve.vesselIdentifier,
      creatorUserId: vve.creatorUserId,
      operationPlanIdentifier: vve.operationPlanIdentifier,
      actualArrival: vve.actualArrivalTime?.timestamp,
      actualBerth: vve.actualBerthTime?.timestamp,
      actualUnberth: vve.actualUnberthTime?.timestamp,
      actualDeparture: vve.actualDepartureTime?.timestamp,
      status: (vve.status as unknown) as string,
      totalTurnaroundTime: vve.totalTurnaroundTime?.value,
      berthOccupancyTime: vve.berthOccupancyTime?.value,
      waitingTimeForBerthing: vve.waitingTimeForBerthing?.value,
      arrivalDelay: vve.arrivalDelay?.value,
      departureDelay: vve.departureDelay?.value,
      operationDelays: vve.operationDelays?.value,
      // Vessel information
      vesselName: vve.vesselName,
      vesselType: vve.vesselType,
      vesselIMO: vve.vesselIMO,
      cargo: vve.cargo,
      agent: vve.agent,
      assignedDock: vve.assignedDock,
      // Executed operations
      executedOperations: vve.executedOperations?.map(op => ExecutedOperationMap.toPersistence(op)),
      // Complementary tasks list - map each domain task to persistence
      complementaryTasks: vve.complementaryTasks?.map(task => ComplementaryTaskMap.toPersistence(task)),
      // US 4.1.8 - Berthing information and warnings
      actualDockId: vve.actualDockId,
      plannedDockId: vve.plannedDockId,
      warnings: vve.warnings?.map(w => ({
        id: w.id,
        type: w.type,
        message: w.message,
        timestamp: w.timestamp,
        createdBy: w.createdBy,
      })),
    };
  }
}
