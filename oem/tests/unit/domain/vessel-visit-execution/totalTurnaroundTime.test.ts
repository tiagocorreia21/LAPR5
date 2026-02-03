import 'reflect-metadata';
import { expect } from 'chai';
import { TotalTurnaroundTime } from '../../../../src/domain/vessel-visit-execution/totalTurnaroundTime';

describe('TotalTurnaroundTime Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid TotalTurnaroundTime with zero', () => {
        // Arrange
        const value = 0;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid TotalTurnaroundTime with positive integer', () => {
        // Arrange
        const value = 360;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid TotalTurnaroundTime with decimal value', () => {
        // Arrange
        const value = 180.5;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid TotalTurnaroundTime with large value', () => {
        // Arrange
        const value = 2880; // 48 hours

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid TotalTurnaroundTime with very small value', () => {
        // Arrange
        const value = 0.25;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

    });

    describe('negative value validation', () => {

      it('should fail when value is negative', () => {
        // Arrange
        const value = -30;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('non-negative');
      });

      it('should fail when value is very small negative number', () => {
        // Arrange
        const value = -0.1;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('non-negative');
      });

    });

    describe('null and undefined validation', () => {

      it('should fail when value is null', () => {
        // Arrange
        const value = null as any;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('totalTurnaroundTime');
      });

      it('should fail when value is undefined', () => {
        // Arrange
        const value = undefined as any;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('totalTurnaroundTime');
      });

    });

    describe('value object equality', () => {

      it('should be equal when values are the same', () => {
        // Arrange
        const totalTurnaroundTime1 = TotalTurnaroundTime.create(360).getValue();
        const totalTurnaroundTime2 = TotalTurnaroundTime.create(360).getValue();

        // Act & Assert
        expect(totalTurnaroundTime1.equals(totalTurnaroundTime2)).to.be.true;
      });

      it('should not be equal when values are different', () => {
        // Arrange
        const totalTurnaroundTime1 = TotalTurnaroundTime.create(360).getValue();
        const totalTurnaroundTime2 = TotalTurnaroundTime.create(480).getValue();

        // Act & Assert
        expect(totalTurnaroundTime1.equals(totalTurnaroundTime2)).to.be.false;
      });

      it('should not be equal when compared with null', () => {
        // Arrange
        const totalTurnaroundTime = TotalTurnaroundTime.create(360).getValue();

        // Act & Assert
        expect(totalTurnaroundTime.equals(null as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct value', () => {
        // Arrange
        const value = 480;
        const totalTurnaroundTime = TotalTurnaroundTime.create(value).getValue();

        // Act
        const result = totalTurnaroundTime.value;

        // Assert
        expect(result).to.equal(value);
      });

    });

    describe('realistic scenarios', () => {

      it('should handle quick turnaround (2 hours)', () => {
        // Arrange
        const value = 120;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(120);
      });

      it('should handle standard turnaround (6 hours)', () => {
        // Arrange
        const value = 360;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(360);
      });

      it('should handle extended turnaround (12 hours)', () => {
        // Arrange
        const value = 720;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(720);
      });

      it('should handle long turnaround (24 hours)', () => {
        // Arrange
        const value = 1440;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(1440);
      });

      it('should handle multi-day turnaround (48 hours)', () => {
        // Arrange
        const value = 2880;

        // Act
        const result = TotalTurnaroundTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(2880);
      });

    });

  });

});

