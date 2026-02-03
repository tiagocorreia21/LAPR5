import 'reflect-metadata';
import { expect } from 'chai';
import { ExecutionMetrics } from '../../../../src/domain/vessel-visit-execution/executionMetrics';
import { TotalTurnaroundTime } from '../../../../src/domain/vessel-visit-execution/totalTurnaroundTime';
import { BerthOccupancyTime } from '../../../../src/domain/vessel-visit-execution/berthOccupancyTime';
import { WaitingTimeForBerthing } from '../../../../src/domain/vessel-visit-execution/waitingTimeForBerthing';
import { ArrivalDelay } from '../../../../src/domain/vessel-visit-execution/arrivalDelay';
import { DepartureDelay } from '../../../../src/domain/vessel-visit-execution/departureDelay';
import { OperationDelays } from '../../../../src/domain/vessel-visit-execution/operationDelays';

describe('ExecutionMetrics Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create valid ExecutionMetrics with all metrics', () => {
        // Arrange
        const props = {
          totalTurnaroundTime: TotalTurnaroundTime.create(480).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(240).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(60).getValue(),
          arrivalDelay: ArrivalDelay.create(30).getValue(),
          departureDelay: DepartureDelay.create(15).getValue(),
          operationDelays: OperationDelays.create(45).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.totalTurnaroundTime?.value).to.equal(480);
        expect(metrics.berthOccupancyTime?.value).to.equal(240);
        expect(metrics.waitingTimeForBerthing?.value).to.equal(60);
        expect(metrics.arrivalDelay?.value).to.equal(30);
        expect(metrics.departureDelay?.value).to.equal(15);
        expect(metrics.operationDelays?.value).to.equal(45);
      });

      it('should create valid ExecutionMetrics with empty object', () => {
        // Arrange
        const props = {};

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.totalTurnaroundTime).to.be.undefined;
        expect(metrics.berthOccupancyTime).to.be.undefined;
        expect(metrics.waitingTimeForBerthing).to.be.undefined;
        expect(metrics.arrivalDelay).to.be.undefined;
        expect(metrics.departureDelay).to.be.undefined;
        expect(metrics.operationDelays).to.be.undefined;
      });

      it('should create valid ExecutionMetrics with only totalTurnaroundTime', () => {
        // Arrange
        const props = {
          totalTurnaroundTime: TotalTurnaroundTime.create(360).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.totalTurnaroundTime?.value).to.equal(360);
        expect(metrics.berthOccupancyTime).to.be.undefined;
      });

      it('should create valid ExecutionMetrics with only berthOccupancyTime', () => {
        // Arrange
        const props = {
          berthOccupancyTime: BerthOccupancyTime.create(180).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.berthOccupancyTime?.value).to.equal(180);
        expect(metrics.totalTurnaroundTime).to.be.undefined;
      });

      it('should create valid ExecutionMetrics with delays only', () => {
        // Arrange
        const props = {
          arrivalDelay: ArrivalDelay.create(20).getValue(),
          departureDelay: DepartureDelay.create(10).getValue(),
          operationDelays: OperationDelays.create(30).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.arrivalDelay?.value).to.equal(20);
        expect(metrics.departureDelay?.value).to.equal(10);
        expect(metrics.operationDelays?.value).to.equal(30);
        expect(metrics.totalTurnaroundTime).to.be.undefined;
      });

      it('should create valid ExecutionMetrics with time metrics only', () => {
        // Arrange
        const props = {
          totalTurnaroundTime: TotalTurnaroundTime.create(600).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(300).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(120).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.totalTurnaroundTime?.value).to.equal(600);
        expect(metrics.berthOccupancyTime?.value).to.equal(300);
        expect(metrics.waitingTimeForBerthing?.value).to.equal(120);
        expect(metrics.arrivalDelay).to.be.undefined;
      });

    });

    describe('getter methods', () => {

      it('should return correct totalTurnaroundTime', () => {
        // Arrange
        const totalTurnaroundTime = TotalTurnaroundTime.create(480).getValue();
        const props = { totalTurnaroundTime };
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act
        const result = metrics.totalTurnaroundTime;

        // Assert
        expect(result).to.equal(totalTurnaroundTime);
        expect(result?.value).to.equal(480);
      });

      it('should return correct berthOccupancyTime', () => {
        // Arrange
        const berthOccupancyTime = BerthOccupancyTime.create(240).getValue();
        const props = { berthOccupancyTime };
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act
        const result = metrics.berthOccupancyTime;

        // Assert
        expect(result).to.equal(berthOccupancyTime);
        expect(result?.value).to.equal(240);
      });

      it('should return correct waitingTimeForBerthing', () => {
        // Arrange
        const waitingTimeForBerthing = WaitingTimeForBerthing.create(60).getValue();
        const props = { waitingTimeForBerthing };
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act
        const result = metrics.waitingTimeForBerthing;

        // Assert
        expect(result).to.equal(waitingTimeForBerthing);
        expect(result?.value).to.equal(60);
      });

      it('should return correct arrivalDelay', () => {
        // Arrange
        const arrivalDelay = ArrivalDelay.create(30).getValue();
        const props = { arrivalDelay };
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act
        const result = metrics.arrivalDelay;

        // Assert
        expect(result).to.equal(arrivalDelay);
        expect(result?.value).to.equal(30);
      });

      it('should return correct departureDelay', () => {
        // Arrange
        const departureDelay = DepartureDelay.create(15).getValue();
        const props = { departureDelay };
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act
        const result = metrics.departureDelay;

        // Assert
        expect(result).to.equal(departureDelay);
        expect(result?.value).to.equal(15);
      });

      it('should return correct operationDelays', () => {
        // Arrange
        const operationDelays = OperationDelays.create(45).getValue();
        const props = { operationDelays };
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act
        const result = metrics.operationDelays;

        // Assert
        expect(result).to.equal(operationDelays);
        expect(result?.value).to.equal(45);
      });

      it('should return undefined for unset metrics', () => {
        // Arrange
        const props = {};
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act & Assert
        expect(metrics.totalTurnaroundTime).to.be.undefined;
        expect(metrics.berthOccupancyTime).to.be.undefined;
        expect(metrics.waitingTimeForBerthing).to.be.undefined;
        expect(metrics.arrivalDelay).to.be.undefined;
        expect(metrics.departureDelay).to.be.undefined;
        expect(metrics.operationDelays).to.be.undefined;
      });

    });

    describe('value object equality', () => {

      it('should be equal when all metrics are the same', () => {
        // Arrange
        const props = {
          totalTurnaroundTime: TotalTurnaroundTime.create(480).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(240).getValue(),
          arrivalDelay: ArrivalDelay.create(30).getValue(),
        };
        const metrics1 = ExecutionMetrics.create(props).getValue();
        const metrics2 = ExecutionMetrics.create(props).getValue();

        // Act & Assert
        expect(metrics1.equals(metrics2)).to.be.true;
      });

      it('should not be equal when metrics are different', () => {
        // Arrange
        const props1 = {
          totalTurnaroundTime: TotalTurnaroundTime.create(480).getValue(),
        };
        const props2 = {
          totalTurnaroundTime: TotalTurnaroundTime.create(360).getValue(),
        };
        const metrics1 = ExecutionMetrics.create(props1).getValue();
        const metrics2 = ExecutionMetrics.create(props2).getValue();

        // Act & Assert
        expect(metrics1.equals(metrics2)).to.be.false;
      });

      it('should not be equal when compared with null', () => {
        // Arrange
        const props = { totalTurnaroundTime: TotalTurnaroundTime.create(480).getValue() };
        const metrics = ExecutionMetrics.create(props).getValue();

        // Act & Assert
        expect(metrics.equals(null as any)).to.be.false;
      });

    });

    describe('realistic scenarios', () => {

      it('should create metrics for efficient vessel visit', () => {
        // Arrange - Quick turnaround with minimal delays
        const props = {
          totalTurnaroundTime: TotalTurnaroundTime.create(240).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(180).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(15).getValue(),
          arrivalDelay: ArrivalDelay.create(5).getValue(),
          departureDelay: DepartureDelay.create(0).getValue(),
          operationDelays: OperationDelays.create(10).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.totalTurnaroundTime?.value).to.equal(240);
        expect(metrics.operationDelays?.value).to.equal(10);
      });

      it('should create metrics for delayed vessel visit', () => {
        // Arrange - Significant delays
        const props = {
          totalTurnaroundTime: TotalTurnaroundTime.create(720).getValue(),
          berthOccupancyTime: BerthOccupancyTime.create(360).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(120).getValue(),
          arrivalDelay: ArrivalDelay.create(90).getValue(),
          departureDelay: DepartureDelay.create(60).getValue(),
          operationDelays: OperationDelays.create(180).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.arrivalDelay?.value).to.equal(90);
        expect(metrics.departureDelay?.value).to.equal(60);
        expect(metrics.operationDelays?.value).to.equal(180);
      });

      it('should create metrics for ongoing vessel visit with partial data', () => {
        // Arrange - Only initial metrics available
        const props = {
          totalTurnaroundTime: TotalTurnaroundTime.create(120).getValue(),
          waitingTimeForBerthing: WaitingTimeForBerthing.create(30).getValue(),
          arrivalDelay: ArrivalDelay.create(15).getValue(),
        };

        // Act
        const result = ExecutionMetrics.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const metrics = result.getValue();
        expect(metrics.totalTurnaroundTime?.value).to.equal(120);
        expect(metrics.berthOccupancyTime).to.be.undefined;
        expect(metrics.departureDelay).to.be.undefined;
      });

    });

  });

});

