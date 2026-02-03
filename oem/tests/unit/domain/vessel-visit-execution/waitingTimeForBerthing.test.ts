import 'reflect-metadata';
import { expect } from 'chai';
import { WaitingTimeForBerthing } from '../../../../src/domain/vessel-visit-execution/waitingTimeForBerthing';

describe('WaitingTimeForBerthing Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid WaitingTimeForBerthing with zero', () => {
        // Arrange
        const value = 0;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid WaitingTimeForBerthing with positive integer', () => {
        // Arrange
        const value = 45;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid WaitingTimeForBerthing with decimal value', () => {
        // Arrange
        const value = 30.5;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid WaitingTimeForBerthing with large value', () => {
        // Arrange
        const value = 480; // 8 hours

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid WaitingTimeForBerthing with very small value', () => {
        // Arrange
        const value = 0.5;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

    });

    describe('negative value validation', () => {

      it('should fail when value is negative', () => {
        // Arrange
        const value = -15;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('non-negative');
      });

      it('should fail when value is very small negative number', () => {
        // Arrange
        const value = -0.01;

        // Act
        const result = WaitingTimeForBerthing.create(value);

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
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('waitingTimeForBerthing');
      });

      it('should fail when value is undefined', () => {
        // Arrange
        const value = undefined as any;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('waitingTimeForBerthing');
      });

    });

    describe('value object equality', () => {

      it('should be equal when values are the same', () => {
        // Arrange
        const waitingTime1 = WaitingTimeForBerthing.create(45).getValue();
        const waitingTime2 = WaitingTimeForBerthing.create(45).getValue();

        // Act & Assert
        expect(waitingTime1.equals(waitingTime2)).to.be.true;
      });

      it('should not be equal when values are different', () => {
        // Arrange
        const waitingTime1 = WaitingTimeForBerthing.create(45).getValue();
        const waitingTime2 = WaitingTimeForBerthing.create(60).getValue();

        // Act & Assert
        expect(waitingTime1.equals(waitingTime2)).to.be.false;
      });

      it('should not be equal when compared with null', () => {
        // Arrange
        const waitingTime = WaitingTimeForBerthing.create(45).getValue();

        // Act & Assert
        expect(waitingTime.equals(null as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct value', () => {
        // Arrange
        const value = 60;
        const waitingTime = WaitingTimeForBerthing.create(value).getValue();

        // Act
        const result = waitingTime.value;

        // Assert
        expect(result).to.equal(value);
      });

    });

    describe('realistic scenarios', () => {

      it('should handle no waiting time (immediate berthing)', () => {
        // Arrange
        const value = 0;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(0);
      });

      it('should handle short wait (15 minutes)', () => {
        // Arrange
        const value = 15;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(15);
      });

      it('should handle typical wait (1 hour)', () => {
        // Arrange
        const value = 60;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(60);
      });

      it('should handle extended wait (4 hours)', () => {
        // Arrange
        const value = 240;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(240);
      });

      it('should handle long wait (12 hours)', () => {
        // Arrange
        const value = 720;

        // Act
        const result = WaitingTimeForBerthing.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(720);
      });

    });

  });

});

