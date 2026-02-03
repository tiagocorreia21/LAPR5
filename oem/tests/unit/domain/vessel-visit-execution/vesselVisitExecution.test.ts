/*
import 'reflect-metadata';
import { expect } from 'chai';
import { VesselVisitExecution } from '../../../../src/domain/vessel-visit-execution/vesselVisitExecution';
import { ExecutionStatus } from '../../../../src/domain/vessel-visit-execution/executionStatus';
import { ActualArrivalTime } from '../../../../src/domain/vessel-visit-execution/actualArrivalTime';
import { ActualBerthTime } from '../../../../src/domain/vessel-visit-execution/actualBerthTime';
import { ActualUnberthTime } from '../../../../src/domain/vessel-visit-execution/actualUnberthTime';
import { ActualDepartureTime } from '../../../../src/domain/vessel-visit-execution/actualDepartureTime';
import { VesselVisitNotificationID } from '../../../../src/domain/vessel-visit-execution/vesselVisitNotificationId';
import { Identifier } from '../../../../src/domain/shared/identifier';
import { TotalTurnaroundTime } from '../../../../src/domain/vessel-visit-execution/totalTurnaroundTime';
import { BerthOccupancyTime } from '../../../../src/domain/vessel-visit-execution/berthOccupancyTime';
import { WaitingTimeForBerthing } from '../../../../src/domain/vessel-visit-execution/waitingTimeForBerthing';
import { ArrivalDelay } from '../../../../src/domain/vessel-visit-execution/arrivalDelay';
import { DepartureDelay } from '../../../../src/domain/vessel-visit-execution/departureDelay';
import { OperationDelays } from '../../../../src/domain/vessel-visit-execution/operationDelays';
import { UniqueEntityID } from '../../../../src/core/domain/UniqueEntityID';

describe('VesselVisitExecution Aggregate Root', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid VesselVisitExecution with minimal required fields', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-001').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.identifier.value).to.equal('VVE-2025-001');
        expect(vve.status).to.equal(ExecutionStatus.IN_PROGRESS);
      });

      it('should create VesselVisitExecution with all timestamp fields', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-002').getValue(),
          status: ExecutionStatus.COMPLETED,
          actualArrivalTime: new ActualArrivalTime(new Date('2025-12-21T10:00:00Z')),
          actualBerthTime: new ActualBerthTime(new Date('2025-12-21T10:30:00Z')),
          actualUnberthTime: new ActualUnberthTime(new Date('2025-12-21T16:00:00Z')),
          actualDepartureTime: new ActualDepartureTime(new Date('2025-12-21T16:30:00Z')),
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.actualArrivalTime?.timestamp).to.deep.equal(new Date('2025-12-21T10:00:00Z'));
        expect(vve.actualBerthTime?.timestamp).to.deep.equal(new Date('2025-12-21T10:30:00Z'));
        expect(vve.actualUnberthTime?.timestamp).to.deep.equal(new Date('2025-12-21T16:00:00Z'));
        expect(vve.actualDepartureTime?.timestamp).to.deep.equal(new Date('2025-12-21T16:30:00Z'));
      });

      it('should create VesselVisitExecution with all metric fields', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-003').getValue(),
          status: ExecutionStatus.COMPLETED,
          totalTurnaroundTime: TotalTurnaroundTime.create(390).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(330).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(30).getValue(),
          arrivalDelay: ArrivalDelay.create(15).getValue(),
          departureDelay: DepartureDelay.create(10).getValue(),
          operationDelays: OperationDelays.create(25).getValue(),
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.totalTurnaroundTime?.value).to.equal(390);
        expect(vve.berthOccupancyTime?.value).to.equal(330);
        expect(vve.waitingTimeForBerthing?.value).to.equal(30);
        expect(vve.arrivalDelay?.value).to.equal(15);
        expect(vve.departureDelay?.value).to.equal(10);
        expect(vve.operationDelays?.value).to.equal(25);
      });

      it('should create VesselVisitExecution with vessel visit notification ID', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-004').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
          vvnId: new VesselVisitNotificationID('VVN-2025-12-21-001'),
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.vvnId?.vvnId).to.equal('VVN-2025-12-21-001');
      });

      it('should create VesselVisitExecution with operation plan identifier', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-005').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
          operationPlanIdentifier: 'OP-2025-12-21-001',
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.operationPlanIdentifier).to.equal('OP-2025-12-21-001');
      });

      it('should create VesselVisitExecution with all fields', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-006').getValue(),
          status: ExecutionStatus.COMPLETED,
          actualArrivalTime: new ActualArrivalTime(new Date('2025-12-21T10:00:00Z')),
          actualBerthTime: new ActualBerthTime(new Date('2025-12-21T10:30:00Z')),
          actualUnberthTime: new ActualUnberthTime(new Date('2025-12-21T16:00:00Z')),
          actualDepartureTime: new ActualDepartureTime(new Date('2025-12-21T16:30:00Z')),
          totalTurnaroundTime: TotalTurnaroundTime.create(390).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(330).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(30).getValue(),
          arrivalDelay: ArrivalDelay.create(15).getValue(),
          departureDelay: DepartureDelay.create(10).getValue(),
          operationDelays: OperationDelays.create(25).getValue(),
          vvnId: new VesselVisitNotificationID('VVN-2025-12-21-001'),
          operationPlanIdentifier: 'OP-2025-12-21-001',
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.identifier.value).to.equal('VVE-2025-006');
        expect(vve.status).to.equal(ExecutionStatus.COMPLETED);
        expect(vve.actualArrivalTime).to.not.be.undefined;
        expect(vve.totalTurnaroundTime).to.not.be.undefined;
        expect(vve.vvnId).to.not.be.undefined;
        expect(vve.operationPlanIdentifier).to.not.be.undefined;
      });

      it('should create VesselVisitExecution with custom ID', () => {
        // Arrange
        const customId = new UniqueEntityID('custom-id-123');
        const props = {
          identifier: Identifier.create('VVE-2025-007').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
        };

        // Act
        const result = VesselVisitExecution.create(props, customId);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.id.toString()).to.equal('custom-id-123');
      });

    });

    describe('validation failures', () => {

      it('should fail when status is null', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-008').getValue(),
          status: null as any,
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('status');
      });

      it('should fail when status is undefined', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-009').getValue(),
          status: undefined as any,
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('status');
      });

    });

    describe('getter methods', () => {

      it('should return correct id', () => {
        // Arrange
        const customId = new UniqueEntityID('test-id');
        const props = {
          identifier: Identifier.create('VVE-2025-010').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
        };
        const vve = VesselVisitExecution.create(props, customId).getValue();

        // Act
        const result = vve.id;

        // Assert
        expect(result.toString()).to.equal('test-id');
      });

      it('should return correct identifier', () => {
        // Arrange
        const identifier = Identifier.create('VVE-2025-011').getValue();
        const props = {
          identifier,
          status: ExecutionStatus.IN_PROGRESS,
        };
        const vve = VesselVisitExecution.create(props).getValue();

        // Act
        const result = vve.identifier;

        // Assert
        expect(result).to.equal(identifier);
        expect(result.value).to.equal('VVE-2025-011');
      });

      it('should return correct status', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-012').getValue(),
          status: ExecutionStatus.SUSPENDED,
        };
        const vve = VesselVisitExecution.create(props).getValue();

        // Act
        const result = vve.status;

        // Assert
        expect(result).to.equal(ExecutionStatus.SUSPENDED);
      });

      it('should return correct actualArrivalTime', () => {
        // Arrange
        const actualArrivalTime = new ActualArrivalTime(new Date('2025-12-21T10:00:00Z'));
        const props = {
          identifier: Identifier.create('VVE-2025-013').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
          actualArrivalTime,
        };
        const vve = VesselVisitExecution.create(props).getValue();

        // Act
        const result = vve.actualArrivalTime;

        // Assert
        expect(result).to.equal(actualArrivalTime);
      });

      it('should return undefined for optional fields when not set', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-014').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
        };
        const vve = VesselVisitExecution.create(props).getValue();

        // Act & Assert
        expect(vve.actualArrivalTime).to.be.undefined;
        expect(vve.actualBerthTime).to.be.undefined;
        expect(vve.actualUnberthTime).to.be.undefined;
        expect(vve.actualDepartureTime).to.be.undefined;
        expect(vve.totalTurnaroundTime).to.be.undefined;
        expect(vve.berthOccupancyTime).to.be.undefined;
        expect(vve.waitingTimeForBerthing).to.be.undefined;
        expect(vve.arrivalDelay).to.be.undefined;
        expect(vve.departureDelay).to.be.undefined;
        expect(vve.operationDelays).to.be.undefined;
        expect(vve.vvnId).to.be.undefined;
        expect(vve.operationPlanIdentifier).to.be.undefined;
      });

    });

    describe('different execution statuses', () => {

      it('should create VesselVisitExecution with IN_PROGRESS status', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-015').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().status).to.equal(ExecutionStatus.IN_PROGRESS);
      });

      it('should create VesselVisitExecution with COMPLETED status', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-016').getValue(),
          status: ExecutionStatus.COMPLETED,
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().status).to.equal(ExecutionStatus.COMPLETED);
      });

      it('should create VesselVisitExecution with SUSPENDED status', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-017').getValue(),
          status: ExecutionStatus.SUSPENDED,
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().status).to.equal(ExecutionStatus.SUSPENDED);
      });

      it('should create VesselVisitExecution with CANCELLED status', () => {
        // Arrange
        const props = {
          identifier: Identifier.create('VVE-2025-018').getValue(),
          status: ExecutionStatus.CANCELLED,
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().status).to.equal(ExecutionStatus.CANCELLED);
      });

    });

    describe('realistic scenarios', () => {

      it('should create a new vessel visit execution at start', () => {
        // Arrange - Just started, only arrival time recorded
        const props = {
          identifier: Identifier.create('VVE-2025-LISBON-001').getValue(),
          status: ExecutionStatus.IN_PROGRESS,
          actualArrivalTime: new ActualArrivalTime(new Date('2025-12-21T08:00:00Z')),
          vvnId: new VesselVisitNotificationID('VVN-LISBON-2025-001'),
          operationPlanIdentifier: 'OP-LISBON-2025-001',
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.status).to.equal(ExecutionStatus.IN_PROGRESS);
        expect(vve.actualArrivalTime).to.not.be.undefined;
        expect(vve.actualDepartureTime).to.be.undefined;
      });

      it('should create a completed vessel visit execution with all data', () => {
        // Arrange - Completed visit with full metrics
        const props = {
          identifier: Identifier.create('VVE-2025-PORTO-002').getValue(),
          status: ExecutionStatus.COMPLETED,
          actualArrivalTime: new ActualArrivalTime(new Date('2025-12-21T08:00:00Z')),
          actualBerthTime: new ActualBerthTime(new Date('2025-12-21T08:45:00Z')),
          actualUnberthTime: new ActualUnberthTime(new Date('2025-12-21T14:30:00Z')),
          actualDepartureTime: new ActualDepartureTime(new Date('2025-12-21T15:00:00Z')),
          totalTurnaroundTime: TotalTurnaroundTime.create(420).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(345).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(45).getValue(),
          arrivalDelay: ArrivalDelay.create(30).getValue(),
          departureDelay: DepartureDelay.create(15).getValue(),
          operationDelays: OperationDelays.create(60).getValue(),
          vvnId: new VesselVisitNotificationID('VVN-PORTO-2025-002'),
          operationPlanIdentifier: 'OP-PORTO-2025-002',
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.status).to.equal(ExecutionStatus.COMPLETED);
        expect(vve.totalTurnaroundTime?.value).to.equal(420);
        expect(vve.arrivalDelay?.value).to.equal(30);
      });

      it('should create a suspended vessel visit execution', () => {
        // Arrange - Visit suspended due to weather or other issues
        const props = {
          identifier: Identifier.create('VVE-2025-SINES-003').getValue(),
          status: ExecutionStatus.SUSPENDED,
          actualArrivalTime: new ActualArrivalTime(new Date('2025-12-21T09:00:00Z')),
          actualBerthTime: new ActualBerthTime(new Date('2025-12-21T09:30:00Z')),
          vvnId: new VesselVisitNotificationID('VVN-SINES-2025-003'),
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.status).to.equal(ExecutionStatus.SUSPENDED);
        expect(vve.actualUnberthTime).to.be.undefined;
        expect(vve.actualDepartureTime).to.be.undefined;
      });

      it('should create a cancelled vessel visit execution', () => {
        // Arrange - Visit cancelled before completion
        const props = {
          identifier: Identifier.create('VVE-2025-FARO-004').getValue(),
          status: ExecutionStatus.CANCELLED,
          actualArrivalTime: new ActualArrivalTime(new Date('2025-12-21T10:00:00Z')),
          vvnId: new VesselVisitNotificationID('VVN-FARO-2025-004'),
          operationPlanIdentifier: 'OP-FARO-2025-004',
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.status).to.equal(ExecutionStatus.CANCELLED);
      });

      it('should create vessel visit with negative delays (early arrival/departure)', () => {
        // Arrange - Vessel arrived and departed early
        const props = {
          identifier: Identifier.create('VVE-2025-AVEIRO-005').getValue(),
          status: ExecutionStatus.COMPLETED,
          actualArrivalTime: new ActualArrivalTime(new Date('2025-12-21T07:30:00Z')),
          actualBerthTime: new ActualBerthTime(new Date('2025-12-21T08:00:00Z')),
          actualUnberthTime: new ActualUnberthTime(new Date('2025-12-21T12:00:00Z')),
          actualDepartureTime: new ActualDepartureTime(new Date('2025-12-21T12:15:00Z')),
          totalTurnaroundTime: TotalTurnaroundTime.create(285).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(240).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(30).getValue(),
          arrivalDelay: ArrivalDelay.create(-30).getValue(), // 30 min early
          departureDelay: DepartureDelay.create(-15).getValue(), // 15 min early
          operationDelays: OperationDelays.create(0).getValue(),
        };

        // Act
        const result = VesselVisitExecution.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const vve = result.getValue();
        expect(vve.arrivalDelay?.value).to.equal(-30);
        expect(vve.departureDelay?.value).to.equal(-15);
      });

    });

  });

});

*/
