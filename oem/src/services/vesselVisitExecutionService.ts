import { Service, Inject } from 'typedi';
import config from '../../config';

import { Result } from '../core/logic/Result';

import { IVesselVisitExecutionDTO } from '../dto/IVesselVisitExecutionDTO';
import { IBerthingUpdateDTO } from '../dto/IBerthingUpdateDTO';
import {
    IUpdateExecutedOperationsRequestDTO,
    IUpdateExecutedOperationsResponseDTO,
} from '../dto/IExecutedOperationDTO';

import { VesselVisitExecution } from '../domain/vessel-visit-execution/vesselVisitExecution';
import { ExecutionStatus } from '../domain/vessel-visit-execution/executionStatus';
import { VesselVisitNotificationID } from '../domain/vessel-visit-execution/vesselVisitNotificationId';

import { Identifier } from '../domain/shared/identifier';

import { ActualArrivalTime } from '../domain/vessel-visit-execution/actualArrivalTime';
import { ActualBerthTime } from '../domain/vessel-visit-execution/actualBerthTime';
import { ActualUnberthTime } from '../domain/vessel-visit-execution/actualUnberthTime';
import { ActualDepartureTime } from '../domain/vessel-visit-execution/actualDepartureTime';

import { TotalTurnaroundTime } from '../domain/vessel-visit-execution/totalTurnaroundTime';
import { BerthOccupancyTime } from '../domain/vessel-visit-execution/berthOccupancyTime';
import { WaitingTimeForBerthing } from '../domain/vessel-visit-execution/waitingTimeForBerthing';

import { ArrivalDelay } from '../domain/vessel-visit-execution/arrivalDelay';
import { DepartureDelay } from '../domain/vessel-visit-execution/departureDelay';
import { OperationDelays } from '../domain/vessel-visit-execution/operationDelays';

import { ExecutedOperation } from '../domain/vessel-visit-execution/executedOperation';
import { OperationExecutionStatus } from '../domain/vessel-visit-execution/operationExecutionStatus';

import { Warning, WarningType } from '../domain/shared/warning';
import { AuditAction } from '../domain/audit/auditLog';

import { VesselVisitExecutionMap } from '../mappers/VesselVisitExecutionMap';

import IVesselVisitExecutionRepo from './IRepos/IVesselVisitExecutionRepo';
import IVesselVisitExecutionService from './IServices/IVesselVisitExecutionService';
import IVesselVisitNotificationService from './IServices/IVesselVisitNotificationService';
import IOperationPlanRepo from './IRepos/IOperationPlanRepo';

import PortFacilitiesClient from './portFacilitiesClient';
import AuditLogService from './auditLogService';

@Service()
export default class VesselVisitExecutionService implements IVesselVisitExecutionService {
    constructor(
        @Inject(config.repos.vesselVisitExecution.name)
        private vveRepo: IVesselVisitExecutionRepo,

        @Inject(config.services.vesselVisitNotification.name)
        private vvnService: IVesselVisitNotificationService,

        @Inject(config.repos.operationPlan.name)
        private operationPlanRepo: IOperationPlanRepo,

        // US 4.1.8 deps
        @Inject('PortFacilitiesClient')
        private portFacilitiesClient: PortFacilitiesClient,

        @Inject('AuditLogService')
        private auditLogService: AuditLogService,
    ) {}

    public async getVesselVisitExecution(identifier: string): Promise<Result<IVesselVisitExecutionDTO>> {
        try {
            if (!identifier || identifier.trim() === '') {
                return Result.fail<IVesselVisitExecutionDTO>('Identifier is required');
            }

            const vve = await this.vveRepo.findByIdentifier(identifier);
            if (!vve) {
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution not found');
            }

            return Result.ok<IVesselVisitExecutionDTO>(VesselVisitExecutionMap.toDTO(vve));
        } catch (e) {
            throw e;
        }
    }

    public async getVesselVisitExecutionByVvnId(vvnId: string): Promise<Result<IVesselVisitExecutionDTO>> {
        try {
            const vve = await this.vveRepo.findByVvnId(vvnId);
            if (!vve) {
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution not found');
            }

            return Result.ok<IVesselVisitExecutionDTO>(VesselVisitExecutionMap.toDTO(vve));
        } catch (e) {
            throw e;
        }
    }

    public async getAllVesselVisitExecutions(filters?: {
        dateFrom?: string;
        dateTo?: string;
        vvnId?: string;
        status?: string;
    }): Promise<Result<IVesselVisitExecutionDTO[]>> {
        try {
            let vves = await this.vveRepo.findAll();

            if (filters) {
                vves = vves.filter(vve => {
                    // date range (based on actualArrival)
                    if (filters.dateFrom && vve.actualArrivalTime) {
                        const arrivalDate = vve.actualArrivalTime.timestamp;
                        const fromDate = new Date(filters.dateFrom);
                        if (arrivalDate < fromDate) return false;
                    }

                    if (filters.dateTo && vve.actualArrivalTime) {
                        const arrivalDate = vve.actualArrivalTime.timestamp;
                        const toDate = new Date(filters.dateTo);
                        toDate.setHours(23, 59, 59, 999);
                        if (arrivalDate > toDate) return false;
                    }

                    // filter by vvnId
                    if (filters.vvnId && vve.vvnId) {
                        if (!vve.vvnId.vvnId.toLowerCase().includes(filters.vvnId.toLowerCase())) {
                            return false;
                        }
                    }

                    // filter by status
                    if (filters.status && vve.status) {
                        if (vve.status.toLowerCase() !== filters.status.toLowerCase()) {
                            return false;
                        }
                    }

                    return true;
                });
            }

            return Result.ok<IVesselVisitExecutionDTO[]>(vves.map(vve => VesselVisitExecutionMap.toDTO(vve)));
        } catch (e) {
            throw e;
        }
    }

    public async createVesselVisitExecution(dto: IVesselVisitExecutionDTO): Promise<Result<IVesselVisitExecutionDTO>> {
        try {
            console.log('[VVE Service] Creating VVE with payload:', JSON.stringify(dto, null, 2));

            // Validate required fields
            if (!dto.vvnId || dto.vvnId.trim() === '') {
                console.error('[VVE Service] Validation failed: vvnId is missing');
                return Result.fail<IVesselVisitExecutionDTO>('VVN identifier is required');
            }

            if (!dto.creatorUserId || dto.creatorUserId.trim() === '') {
                console.error('[VVE Service] Validation failed: creatorUserId is missing');
                return Result.fail<IVesselVisitExecutionDTO>('Creator user ID is required');
            }

            console.log(`[VVE Service] Validating VVN exists: ${dto.vvnId}`);
            const vvnResult = await this.vvnService.getVesselVisitNotificationById(dto.vvnId);

            if (vvnResult.isFailure) {
                console.error(`[VVE Service] VVN with ID ${dto.vvnId} not found. Error: ${vvnResult.error}`);
                return Result.fail<IVesselVisitExecutionDTO>(
                    `VVN with ID '${dto.vvnId}' not found. Please create the Vessel Visit Notification first before creating a VVE.`,
                );
            }

            const vvn = vvnResult.getValue();
            console.log('[VVE Service] VVN found:', JSON.stringify(vvn, null, 2));

            // Extract vessel identifier from VVN (use vesselName as identifier)
            const vesselIdentifier = dto.vesselIdentifier || (vvn as any).vesselName;
            if (!vesselIdentifier) {
                console.error('[VVE Service] Vessel identifier could not be determined');
                return Result.fail<IVesselVisitExecutionDTO>('Vessel identifier could not be determined from VVN');
            }

            console.log(`[VVE Service] Using vesselIdentifier: ${vesselIdentifier}`);

            // Auto-generate identifier if not provided (REMOTE behavior)
            let identifier = dto.identifier;
            if (!identifier || identifier.trim() === '') {
                const timestamp = Date.now();
                identifier = `VVE-${dto.vvnId}-${timestamp}`;
                console.log(`[VVE Service] Auto-generated identifier: ${identifier}`);
            }

            console.log('[VVE Service] Creating Identifier value object');
            const identifierOrError = Identifier.create(identifier);

            if (identifierOrError.isFailure) {
                console.error(`[VVE Service] Identifier creation failed: ${identifierOrError.errorValue()}`);
                return Result.fail<IVesselVisitExecutionDTO>(identifierOrError.errorValue());
            }

            // Check if VVE with this identifier already exists
            console.log(`[VVE Service] Checking if identifier already exists: ${identifier}`);
            const existingVve = await this.vveRepo.findByIdentifier(identifier);

            if (existingVve) {
                console.error(`[VVE Service] VVE with identifier ${identifier} already exists`);
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution with this identifier already exists');
            }

            // Default status
            const status = (dto.status as ExecutionStatus) || ExecutionStatus.IN_PROGRESS;
            console.log(`[VVE Service] Status: ${status}`);

            // Default arrival now if not provided
            const actualArrivalTime = dto.actualArrival
                ? new ActualArrivalTime(new Date(dto.actualArrival))
                : new ActualArrivalTime(new Date());

            console.log(`[VVE Service] Actual arrival time: ${actualArrivalTime.timestamp}`);

            // US 4.1.8 - Snapshot plannedDockId from Operation Plan if available (YOUR behavior)
            let plannedDockId: string | undefined = undefined;
            if (dto.operationPlanIdentifier) {
                try {
                    const operationPlan = await this.operationPlanRepo.findByPlanId(dto.operationPlanIdentifier);
                    if (operationPlan) {
                        plannedDockId = (operationPlan as any).dockId;
                        console.log(
                            `[VVE Creation] Snapshotted plannedDockId: ${plannedDockId} from Operation Plan ${dto.operationPlanIdentifier}`,
                        );
                    }
                } catch (error) {
                    console.warn(
                        `[VVE Creation] Could not fetch Operation Plan ${dto.operationPlanIdentifier} for plannedDockId snapshot:`,
                        error,
                    );
                }
            }

            console.log('[VVE Service] Creating VesselVisitExecution aggregate');
            const vveOrError = VesselVisitExecution.create({
                identifier: identifierOrError.getValue(),
                vvnId: new VesselVisitNotificationID(dto.vvnId),
                vesselIdentifier: vesselIdentifier,
                creatorUserId: dto.creatorUserId,
                operationPlanIdentifier: dto.operationPlanIdentifier,
                actualArrivalTime: actualArrivalTime,

                actualBerthTime: dto.actualBerth ? new ActualBerthTime(new Date(dto.actualBerth)) : undefined,
                actualUnberthTime: dto.actualUnberth ? new ActualUnberthTime(new Date(dto.actualUnberth)) : undefined,
                actualDepartureTime: dto.actualDeparture ? new ActualDepartureTime(new Date(dto.actualDeparture)) : undefined,

                status: status,

                totalTurnaroundTime:
                    dto.totalTurnaroundTime !== undefined ? TotalTurnaroundTime.create(dto.totalTurnaroundTime).getValue() : undefined,
                berthOccupancyTime:
                    dto.berthOccupancyTime !== undefined ? BerthOccupancyTime.create(dto.berthOccupancyTime).getValue() : undefined,
                waitingTimeForBerthing:
                    dto.waitingTimeForBerthing !== undefined
                        ? WaitingTimeForBerthing.create(dto.waitingTimeForBerthing).getValue()
                        : undefined,
                arrivalDelay: dto.arrivalDelay !== undefined ? ArrivalDelay.create(dto.arrivalDelay).getValue() : undefined,
                departureDelay: dto.departureDelay !== undefined ? DepartureDelay.create(dto.departureDelay).getValue() : undefined,
                operationDelays: dto.operationDelays !== undefined ? OperationDelays.create(dto.operationDelays).getValue() : undefined,

                // vessel info
                vesselName: dto.vesselName,
                vesselType: dto.vesselType,
                vesselIMO: dto.vesselIMO,
                cargo: dto.cargo,
                agent: dto.agent,
                assignedDock: dto.assignedDock,

                // US 4.1.8
                plannedDockId: plannedDockId,
            });

            if (vveOrError.isFailure) {
                console.error(`[VVE Service] VVE creation failed: ${vveOrError.errorValue()}`);
                return Result.fail<IVesselVisitExecutionDTO>(vveOrError.errorValue());
            }

            const vve = vveOrError.getValue();

            console.log('[VVE Service] VVE aggregate created successfully, saving to repository');
            await this.vveRepo.save(vve);

            console.log(`[VVE Service] VVE saved successfully with identifier: ${identifier}`);

            return Result.ok<IVesselVisitExecutionDTO>(VesselVisitExecutionMap.toDTO(vve));
        } catch (e) {
            console.error('[VVE Service] Exception during VVE creation:', e);
            throw e;
        }
    }

    public async updateVesselVisitExecution(dto: IVesselVisitExecutionDTO): Promise<Result<IVesselVisitExecutionDTO>> {
        try {
            if (!dto.identifier || dto.identifier.trim() === '') {
                return Result.fail<IVesselVisitExecutionDTO>('Identifier is required');
            }

            const vve = await this.vveRepo.findByIdentifier(dto.identifier);
            if (!vve) {
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution not found');
            }

            if (dto.actualArrival) vve.props.actualArrivalTime = new ActualArrivalTime(new Date(dto.actualArrival));
            if (dto.actualBerth) vve.props.actualBerthTime = new ActualBerthTime(new Date(dto.actualBerth));
            if (dto.actualUnberth) vve.props.actualUnberthTime = new ActualUnberthTime(new Date(dto.actualUnberth));
            if (dto.actualDeparture) vve.props.actualDepartureTime = new ActualDepartureTime(new Date(dto.actualDeparture));
            if (dto.status) vve.props.status = dto.status as ExecutionStatus;

            if (dto.operationPlanIdentifier !== undefined) vve.props.operationPlanIdentifier = dto.operationPlanIdentifier;
            if (dto.totalTurnaroundTime !== undefined)
                vve.props.totalTurnaroundTime = TotalTurnaroundTime.create(dto.totalTurnaroundTime).getValue();
            if (dto.berthOccupancyTime !== undefined)
                vve.props.berthOccupancyTime = BerthOccupancyTime.create(dto.berthOccupancyTime).getValue();
            if (dto.waitingTimeForBerthing !== undefined)
                vve.props.waitingTimeForBerthing = WaitingTimeForBerthing.create(dto.waitingTimeForBerthing).getValue();
            if (dto.arrivalDelay !== undefined) vve.props.arrivalDelay = ArrivalDelay.create(dto.arrivalDelay).getValue();
            if (dto.departureDelay !== undefined) vve.props.departureDelay = DepartureDelay.create(dto.departureDelay).getValue();
            if (dto.operationDelays !== undefined) vve.props.operationDelays = OperationDelays.create(dto.operationDelays).getValue();

            await this.vveRepo.save(vve);

            return Result.ok<IVesselVisitExecutionDTO>(VesselVisitExecutionMap.toDTO(vve));
        } catch (e) {
            throw e;
        }
    }

    public async deleteVesselVisitExecution(identifier: string): Promise<Result<void>> {
        try {
            if (!identifier || identifier.trim() === '') {
                return Result.fail<void>('Identifier is required');
            }

            const vve = await this.vveRepo.findByIdentifier(identifier);
            if (!vve) {
                return Result.fail<void>('Vessel visit execution not found');
            }

            await this.vveRepo.delete(identifier);
            return Result.ok<void>();
        } catch (e) {
            throw e;
        }
    }

    public async completeVesselVisitExecution(
        identifier: string,
        actualUnberth: string,
        actualDeparture: string,
    ): Promise<Result<IVesselVisitExecutionDTO>> {
        try {
            if (!identifier || identifier.trim() === '') {
                return Result.fail<IVesselVisitExecutionDTO>('Identifier is required');
            }

            if (!actualUnberth || actualUnberth.trim() === '') {
                return Result.fail<IVesselVisitExecutionDTO>('Actual unberth time is required');
            }

            if (!actualDeparture || actualDeparture.trim() === '') {
                return Result.fail<IVesselVisitExecutionDTO>('Actual departure time is required');
            }

            const vve = await this.vveRepo.findByIdentifier(identifier);
            if (!vve) {
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution not found');
            }

            if (vve.status === 'COMPLETED') {
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution is already completed');
            }

            vve.props.actualUnberthTime = new ActualUnberthTime(new Date(actualUnberth));
            vve.props.actualDepartureTime = new ActualDepartureTime(new Date(actualDeparture));
            vve.props.status = 'COMPLETED' as ExecutionStatus;

            if (vve.actualArrivalTime && vve.actualBerthTime) {
                const arrival = vve.actualArrivalTime.timestamp.getTime();
                const berth = vve.actualBerthTime.timestamp.getTime();
                const unberth = new Date(actualUnberth).getTime();
                const departure = new Date(actualDeparture).getTime();

                const totalTurnaroundMinutes = Math.round((departure - arrival) / (1000 * 60));
                vve.props.totalTurnaroundTime = TotalTurnaroundTime.create(totalTurnaroundMinutes).getValue();

                const berthOccupancyMinutes = Math.round((unberth - berth) / (1000 * 60));
                vve.props.berthOccupancyTime = BerthOccupancyTime.create(berthOccupancyMinutes).getValue();

                const waitingMinutes = Math.round((berth - arrival) / (1000 * 60));
                vve.props.waitingTimeForBerthing = WaitingTimeForBerthing.create(waitingMinutes).getValue();
            }

            await this.vveRepo.save(vve);

            console.log(
                JSON.stringify({
                    action: 'VVE_COMPLETED',
                    timestamp: new Date().toISOString(),
                    identifier,
                    actualUnberth,
                    actualDeparture,
                    status: 'COMPLETED',
                }),
            );

            return Result.ok<IVesselVisitExecutionDTO>(VesselVisitExecutionMap.toDTO(vve));
        } catch (e) {
            throw e;
        }
    }

    /**
     * US 4.1.9 - Initialize executed operations from an operation plan
     */
    public async initializeExecutedOperationsFromPlan(vveIdentifier: string, operationPlanId: string): Promise<Result<IVesselVisitExecutionDTO>> {
        try {
            if (!vveIdentifier || vveIdentifier.trim() === '') {
                return Result.fail<IVesselVisitExecutionDTO>('VVE identifier is required');
            }

            if (!operationPlanId || operationPlanId.trim() === '') {
                return Result.fail<IVesselVisitExecutionDTO>('Operation plan ID is required');
            }

            const vve = await this.vveRepo.findByIdentifier(vveIdentifier);
            if (!vve) {
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution not found');
            }

            const operationPlan = await this.operationPlanRepo.findByPlanId(operationPlanId);
            if (!operationPlan) {
                return Result.fail<IVesselVisitExecutionDTO>('Operation plan not found');
            }

            const executedOperations: ExecutedOperation[] = [];

            for (const plannedOp of (operationPlan as any).operations) {
                const executedOpOrError = ExecutedOperation.createFromPlanned(
                    plannedOp.sequenceNumber,
                    plannedOp.taskType,
                    plannedOp.plannedStart,
                    plannedOp.plannedEnd,
                    plannedOp.assignedResources,
                    plannedOp.notes,
                );

                if (executedOpOrError.isFailure) {
                    return Result.fail<IVesselVisitExecutionDTO>(`Failed to create executed operation: ${executedOpOrError.error}`);
                }

                executedOperations.push(executedOpOrError.getValue());
            }

            vve.props.executedOperations = executedOperations;
            vve.props.operationPlanIdentifier = operationPlanId;

            await this.vveRepo.save(vve);

            console.log(
                JSON.stringify({
                    action: 'VVE_OPERATIONS_INITIALIZED',
                    timestamp: new Date().toISOString(),
                    vveIdentifier,
                    operationPlanId,
                    operationsCount: executedOperations.length,
                }),
            );

            return Result.ok<IVesselVisitExecutionDTO>(VesselVisitExecutionMap.toDTO(vve));
        } catch (e) {
            throw e;
        }
    }

    /**
     * US 4.1.9 - Update executed operations
     */
    public async updateExecutedOperations(request: IUpdateExecutedOperationsRequestDTO): Promise<Result<IUpdateExecutedOperationsResponseDTO>> {
        try {
            if (!request.identifier || request.identifier.trim() === '') {
                return Result.fail<IUpdateExecutedOperationsResponseDTO>('VVE identifier is required');
            }

            if (!request.operatorId || request.operatorId.trim() === '') {
                return Result.fail<IUpdateExecutedOperationsResponseDTO>('Operator ID is required');
            }

            if (!request.operations || request.operations.length === 0) {
                return Result.fail<IUpdateExecutedOperationsResponseDTO>('At least one operation update is required');
            }

            const vve = await this.vveRepo.findByIdentifier(request.identifier);
            if (!vve) {
                return Result.fail<IUpdateExecutedOperationsResponseDTO>('Vessel visit execution not found');
            }

            if (vve.status === ExecutionStatus.COMPLETED) {
                return Result.fail<IUpdateExecutedOperationsResponseDTO>('Cannot update operations for a completed vessel visit execution');
            }

            if ((vve.status as any) === ExecutionStatus.CANCELLED) {
                return Result.fail<IUpdateExecutedOperationsResponseDTO>('Cannot update operations for a cancelled vessel visit execution');
            }

            if (!vve.executedOperations || vve.executedOperations.length === 0) {
                if (vve.operationPlanIdentifier) {
                    const initResult = await this.initializeExecutedOperationsFromPlan(request.identifier, vve.operationPlanIdentifier);

                    if (initResult.isFailure) {
                        return Result.fail<IUpdateExecutedOperationsResponseDTO>(`Failed to initialize operations: ${initResult.error}`);
                    }

                    const updatedVve = await this.vveRepo.findByIdentifier(request.identifier);
                    if (updatedVve) {
                        vve.props.executedOperations = updatedVve.executedOperations;
                    }
                } else {
                    return Result.fail<IUpdateExecutedOperationsResponseDTO>('VVE has no operation plan associated. Cannot update operations.');
                }
            }

            const updatedOperations: ExecutedOperation[] = [...(vve.executedOperations || [])];
            let operationsUpdated = 0;
            let operationsStarted = 0;
            let operationsCompleted = 0;
            let operationsDelayed = 0;

            for (const opUpdate of request.operations) {
                const index = updatedOperations.findIndex(op => op.sequenceNumber === opUpdate.sequenceNumber);

                if (index === -1) {
                    return Result.fail<IUpdateExecutedOperationsResponseDTO>(`Operation with sequence number ${opUpdate.sequenceNumber} not found`);
                }

                const currentOp = updatedOperations[index];

                const updatedOpOrError = ExecutedOperation.create({
                    sequenceNumber: opUpdate.sequenceNumber,
                    taskType: opUpdate.taskType,
                    plannedStart: new Date(opUpdate.plannedStart),
                    plannedEnd: new Date(opUpdate.plannedEnd),
                    actualStart: opUpdate.actualStart ? new Date(opUpdate.actualStart) : currentOp.actualStart,
                    actualEnd: opUpdate.actualEnd ? new Date(opUpdate.actualEnd) : currentOp.actualEnd,
                    plannedResources: opUpdate.plannedResources,
                    actualResources: opUpdate.actualResources || currentOp.actualResources,
                    status: opUpdate.status,
                    notes: opUpdate.notes !== undefined ? opUpdate.notes : currentOp.notes,
                    operatorId: request.operatorId,
                    lastUpdatedAt: new Date(),
                });

                if (updatedOpOrError.isFailure) {
                    return Result.fail<IUpdateExecutedOperationsResponseDTO>(
                        `Failed to update operation ${opUpdate.sequenceNumber}: ${updatedOpOrError.error}`,
                    );
                }

                const updatedOp = updatedOpOrError.getValue();
                updatedOperations[index] = updatedOp;
                operationsUpdated++;

                if (updatedOp.status === OperationExecutionStatus.STARTED && currentOp.status !== OperationExecutionStatus.STARTED) {
                    operationsStarted++;
                }

                if (updatedOp.status === OperationExecutionStatus.COMPLETED && currentOp.status !== OperationExecutionStatus.COMPLETED) {
                    operationsCompleted++;
                }

                if (updatedOp.isDelayed) {
                    operationsDelayed++;
                }
            }

            vve.props.executedOperations = updatedOperations;

            const totalDelayMinutes = updatedOperations
                .filter(op => op.isDelayed)
                .reduce((sum, op) => sum + op.delayMinutes, 0);

            if (totalDelayMinutes > 0) {
                vve.props.operationDelays = OperationDelays.create(totalDelayMinutes).getValue();
            }

            const allCompleted = updatedOperations.every(
                op => op.status === OperationExecutionStatus.COMPLETED || op.status === OperationExecutionStatus.CANCELLED,
            );

            if (allCompleted && vve.status === ExecutionStatus.IN_PROGRESS) {
                console.log(
                    JSON.stringify({
                        action: 'ALL_OPERATIONS_COMPLETE',
                        timestamp: new Date().toISOString(),
                        vveIdentifier: request.identifier,
                        message: 'All operations completed. VVE ready for completion.',
                    }),
                );
            }

            await this.vveRepo.save(vve);

            console.log(
                JSON.stringify({
                    action: 'VVE_OPERATIONS_UPDATED',
                    timestamp: new Date().toISOString(),
                    vveIdentifier: request.identifier,
                    operatorId: request.operatorId,
                    operationsUpdated,
                    operationsStarted,
                    operationsCompleted,
                    operationsDelayed,
                }),
            );

            return Result.ok<IUpdateExecutedOperationsResponseDTO>({
                success: true,
                message: 'Executed operations updated successfully',
                vveIdentifier: request.identifier,
                operationsUpdated,
                operationsStarted,
                operationsCompleted,
                operationsDelayed,
            });
        } catch (e) {
            throw e;
        }
    }

    /**
     * US 4.1.8 - Update berthing information (actual berth time and dock)
     */
    public async updateBerthing(
        identifier: string,
        berthingData: IBerthingUpdateDTO,
        userId: string,
    ): Promise<Result<IVesselVisitExecutionDTO>> {
        try {
            // 1) fetch vve
            const vve = await this.vveRepo.findByIdentifier(identifier);
            if (!vve) {
                await this.logBerthingAudit(userId, identifier, [], false, 'Vessel visit execution not found');
                return Result.fail<IVesselVisitExecutionDTO>('Vessel visit execution not found');
            }

            // 2) status check
            if (vve.status !== ExecutionStatus.IN_PROGRESS) {
                const msg = `Cannot update berthing for VVE with status '${vve.status}'. Only 'IN_PROGRESS' allowed.`;
                await this.logBerthingAudit(userId, identifier, [], false, msg);
                return Result.fail<IVesselVisitExecutionDTO>(msg);
            }

            // 3) berth time validation
            const newBerthTime = new Date(berthingData.actualBerthTime);
            if (isNaN(newBerthTime.getTime())) {
                const msg = 'Invalid berth time format. Must be ISO 8601 timestamp.';
                await this.logBerthingAudit(userId, identifier, [], false, msg);
                return Result.fail<IVesselVisitExecutionDTO>(msg);
            }

            if (vve.actualArrivalTime && newBerthTime < vve.actualArrivalTime.timestamp) {
                const msg = 'Actual berth time cannot be before actual arrival time';
                await this.logBerthingAudit(userId, identifier, [], false, msg);
                return Result.fail<IVesselVisitExecutionDTO>(msg);
            }

            // 4) dock validation
            let dockExists: boolean;
            try {
                dockExists = await this.portFacilitiesClient.validateDock(berthingData.actualDockId);
            } catch (error: any) {
                await this.logBerthingAudit(
                    userId,
                    identifier,
                    [],
                    false,
                    `Port facilities service unavailable: ${error?.message}`,
                );

                return Result.fail<IVesselVisitExecutionDTO>(
                    'Unable to validate dock. Port facilities service is temporarily unavailable. Please retry.',
                );
            }

            if (!dockExists) {
                const msg = `Dock '${berthingData.actualDockId}' does not exist in port facilities system`;
                await this.logBerthingAudit(userId, identifier, [], false, msg);
                return Result.fail<IVesselVisitExecutionDTO>(msg);
            }

            // 5) old values
            const oldBerthTime = vve.actualBerthTime?.timestamp;
            const oldDockId = vve.actualDockId;

            // 6) update
            const actualBerthTime = new ActualBerthTime(newBerthTime);
            vve.updateBerthing(actualBerthTime, berthingData.actualDockId);

            // 7) mismatch warning
            if (vve.plannedDockId && vve.actualDockId !== vve.plannedDockId) {
                const warningResult = Warning.create({
                    type: WarningType.DOCK_MISMATCH,
                    message: `Actual dock (${vve.actualDockId}) differs from planned dock (${vve.plannedDockId})`,
                    timestamp: new Date(),
                    createdBy: 'SYSTEM',
                });

                if (warningResult.isSuccess) {
                    vve.addWarning(warningResult.getValue());
                }
            }

            // 8) persist
            await this.vveRepo.save(vve);

            // 9) audit success
            await this.logBerthingAudit(
                userId,
                identifier,
                [
                    {
                        field: 'actualBerthTime',
                        oldValue: oldBerthTime?.toISOString(),
                        newValue: berthingData.actualBerthTime,
                    },
                    {
                        field: 'actualDockId',
                        oldValue: oldDockId,
                        newValue: berthingData.actualDockId,
                    },
                ],
                true,
            );

            // 10) return dto
            return Result.ok<IVesselVisitExecutionDTO>(VesselVisitExecutionMap.toDTO(vve));
        } catch (e: any) {
            await this.logBerthingAudit(userId, identifier, [], false, e?.message);
            throw e;
        }
    }

    private async logBerthingAudit(
        userId: string,
        entityId: string,
        changedFields: Array<{ field: string; oldValue: any; newValue: any }>,
        success: boolean,
        errorMessage?: string,
    ): Promise<void> {
        try {
            await this.auditLogService.log({
                userId,
                action: AuditAction.BERTH_UPDATE,
                entityType: 'VesselVisitExecution',
                entityId,
                changedFields,
                success,
                errorMessage,
            });
        } catch (error) {
            // do not fail operation if audit logging fails
            console.error('[VesselVisitExecutionService] Failed to log audit entry:', error);
        }
    }
}
