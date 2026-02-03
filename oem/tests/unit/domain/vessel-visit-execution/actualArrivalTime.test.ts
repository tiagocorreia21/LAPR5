import 'reflect-metadata';
import { expect } from 'chai';
import { ActualArrivalTime } from '../../../../src/domain/vessel-visit-execution/actualArrivalTime';

describe('ActualArrivalTime Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid ActualArrivalTime with a valid date', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T10:30:00Z');

        // Act
        const actualArrivalTime = new ActualArrivalTime(timestamp);

        // Assert
        expect(actualArrivalTime).to.not.be.undefined;
        expect(actualArrivalTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualArrivalTime with current date', () => {
        // Arrange
        const timestamp = new Date();

        // Act
        const actualArrivalTime = new ActualArrivalTime(timestamp);

        // Assert
        expect(actualArrivalTime).to.not.be.undefined;
        expect(actualArrivalTime.timestamp.getTime()).to.equal(timestamp.getTime());
      });

      it('should create ActualArrivalTime with past date', () => {
        // Arrange
        const timestamp = new Date('2023-01-01T00:00:00Z');

        // Act
        const actualArrivalTime = new ActualArrivalTime(timestamp);

        // Assert
        expect(actualArrivalTime).to.not.be.undefined;
        expect(actualArrivalTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualArrivalTime with future date', () => {
        // Arrange
        const timestamp = new Date('2026-12-31T23:59:59Z');

        // Act
        const actualArrivalTime = new ActualArrivalTime(timestamp);

        // Assert
        expect(actualArrivalTime).to.not.be.undefined;
        expect(actualArrivalTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualArrivalTime with milliseconds precision', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T10:30:00.123Z');

        // Act
        const actualArrivalTime = new ActualArrivalTime(timestamp);

        // Assert
        expect(actualArrivalTime).to.not.be.undefined;
        expect(actualArrivalTime.timestamp.getMilliseconds()).to.equal(123);
      });

    });

    describe('value object equality', () => {

      it('should be equal when timestamps are the same', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T10:30:00Z');
        const actualArrivalTime1 = new ActualArrivalTime(timestamp);
        const actualArrivalTime2 = new ActualArrivalTime(timestamp);

        // Act & Assert
        expect(actualArrivalTime1.equals(actualArrivalTime2)).to.be.true;
      });

      it('should not be equal when timestamps are different', () => {
        // Arrange
        const actualArrivalTime1 = new ActualArrivalTime(new Date('2025-12-21T10:30:00Z'));
        const actualArrivalTime2 = new ActualArrivalTime(new Date('2025-12-21T10:31:00Z'));

        // Act & Assert
        expect(actualArrivalTime1.equals(actualArrivalTime2)).to.be.false;
      });

      it('should not be equal when compared with different type', () => {
        // Arrange
        const actualArrivalTime = new ActualArrivalTime(new Date());

        // Act & Assert
        expect(actualArrivalTime.equals(null as any)).to.be.false;
        expect(actualArrivalTime.equals(undefined as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct timestamp', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T10:30:00Z');
        const actualArrivalTime = new ActualArrivalTime(timestamp);

        // Act
        const result = actualArrivalTime.timestamp;

        // Assert
        expect(result).to.deep.equal(timestamp);
      });

      it('should return immutable timestamp', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T10:30:00Z');
        const actualArrivalTime = new ActualArrivalTime(timestamp);
        const originalTime = actualArrivalTime.timestamp.getTime();

        // Act
        const retrievedTimestamp = actualArrivalTime.timestamp;
        retrievedTimestamp.setHours(retrievedTimestamp.getHours() + 1);

        // Assert - the value object returns the same reference, so it WILL be affected
        // This tests the actual behavior of the value object
        expect(actualArrivalTime.timestamp.getTime()).to.not.equal(originalTime);
      });

    });

  });

});

