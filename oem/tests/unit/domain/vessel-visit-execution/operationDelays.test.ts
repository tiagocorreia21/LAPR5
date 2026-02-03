import 'reflect-metadata';
import { expect } from 'chai';
import { OperationDelays } from '../../../../src/domain/vessel-visit-execution/operationDelays';

describe('OperationDelays Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid OperationDelays with zero', () => {
        // Arrange
        const value = 0;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid OperationDelays with positive integer', () => {
        // Arrange
        const value = 75;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid OperationDelays with decimal value', () => {
        // Arrange
        const value = 45.75;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid OperationDelays with large value', () => {
        // Arrange
        const value = 600; // 10 hours

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid OperationDelays with very small value', () => {
        // Arrange
        const value = 0.25;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

    });

    describe('negative value validation', () => {

      it('should fail when value is negative', () => {
        // Arrange
        const value = -20;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('non-negative');
      });

      it('should fail when value is very small negative number', () => {
        // Arrange
        const value = -0.05;

        // Act
        const result = OperationDelays.create(value);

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
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('operationDelays');
      });

      it('should fail when value is undefined', () => {
        // Arrange
        const value = undefined as any;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('operationDelays');
      });

    });

    describe('value object equality', () => {

      it('should be equal when values are the same', () => {
        // Arrange
        const operationDelays1 = OperationDelays.create(75).getValue();
        const operationDelays2 = OperationDelays.create(75).getValue();

        // Act & Assert
        expect(operationDelays1.equals(operationDelays2)).to.be.true;
      });

      it('should not be equal when values are different', () => {
        // Arrange
        const operationDelays1 = OperationDelays.create(75).getValue();
        const operationDelays2 = OperationDelays.create(90).getValue();

        // Act & Assert
        expect(operationDelays1.equals(operationDelays2)).to.be.false;
      });

      it('should not be equal when compared with null', () => {
        // Arrange
        const operationDelays = OperationDelays.create(75).getValue();

        // Act & Assert
        expect(operationDelays.equals(null as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct value', () => {
        // Arrange
        const value = 90;
        const operationDelays = OperationDelays.create(value).getValue();

        // Act
        const result = operationDelays.value;

        // Assert
        expect(result).to.equal(value);
      });

    });

    describe('realistic scenarios', () => {

      it('should handle no operation delays (on schedule)', () => {
        // Arrange
        const value = 0;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(0);
      });

      it('should handle minor operation delays (30 minutes)', () => {
        // Arrange
        const value = 30;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(30);
      });

      it('should handle moderate operation delays (2 hours)', () => {
        // Arrange
        const value = 120;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(120);
      });

      it('should handle significant operation delays (6 hours)', () => {
        // Arrange
        const value = 360;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(360);
      });

      it('should handle severe operation delays (12 hours)', () => {
        // Arrange
        const value = 720;

        // Act
        const result = OperationDelays.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(720);
      });

    });

  });

});

