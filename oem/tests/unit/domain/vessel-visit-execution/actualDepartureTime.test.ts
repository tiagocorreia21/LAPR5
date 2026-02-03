import 'reflect-metadata';
import { expect } from 'chai';
import { ActualDepartureTime } from '../../../../src/domain/vessel-visit-execution/actualDepartureTime';

describe('ActualDepartureTime Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid ActualDepartureTime with a valid date', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T16:00:00Z');

        // Act
        const actualDepartureTime = new ActualDepartureTime(timestamp);

        // Assert
        expect(actualDepartureTime).to.not.be.undefined;
        expect(actualDepartureTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualDepartureTime with current date', () => {
        // Arrange
        const timestamp = new Date();

        // Act
        const actualDepartureTime = new ActualDepartureTime(timestamp);

        // Assert
        expect(actualDepartureTime).to.not.be.undefined;
        expect(actualDepartureTime.timestamp.getTime()).to.equal(timestamp.getTime());
      });

      it('should create ActualDepartureTime with past date', () => {
        // Arrange
        const timestamp = new Date('2023-08-20T20:00:00Z');

        // Act
        const actualDepartureTime = new ActualDepartureTime(timestamp);

        // Assert
        expect(actualDepartureTime).to.not.be.undefined;
        expect(actualDepartureTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualDepartureTime with future date', () => {
        // Arrange
        const timestamp = new Date('2029-06-30T22:00:00Z');

        // Act
        const actualDepartureTime = new ActualDepartureTime(timestamp);

        // Assert
        expect(actualDepartureTime).to.not.be.undefined;
        expect(actualDepartureTime.timestamp).to.deep.equal(timestamp);
      });

      it('should preserve milliseconds precision', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T16:00:00.999Z');

        // Act
        const actualDepartureTime = new ActualDepartureTime(timestamp);

        // Assert
        expect(actualDepartureTime).to.not.be.undefined;
        expect(actualDepartureTime.timestamp.getMilliseconds()).to.equal(999);
      });

      it('should handle edge case of midnight', () => {
        // Arrange
        const timestamp = new Date('2025-12-22T00:00:00Z');

        // Act
        const actualDepartureTime = new ActualDepartureTime(timestamp);

        // Assert
        expect(actualDepartureTime).to.not.be.undefined;
        expect(actualDepartureTime.timestamp).to.deep.equal(timestamp);
      });

    });

    describe('value object equality', () => {

      it('should be equal when timestamps are the same', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T16:00:00Z');
        const actualDepartureTime1 = new ActualDepartureTime(timestamp);
        const actualDepartureTime2 = new ActualDepartureTime(timestamp);

        // Act & Assert
        expect(actualDepartureTime1.equals(actualDepartureTime2)).to.be.true;
      });

      it('should not be equal when timestamps are different', () => {
        // Arrange
        const actualDepartureTime1 = new ActualDepartureTime(new Date('2025-12-21T16:00:00Z'));
        const actualDepartureTime2 = new ActualDepartureTime(new Date('2025-12-21T17:00:00Z'));

        // Act & Assert
        expect(actualDepartureTime1.equals(actualDepartureTime2)).to.be.false;
      });

      it('should not be equal when compared with null or undefined', () => {
        // Arrange
        const actualDepartureTime = new ActualDepartureTime(new Date());

        // Act & Assert
        expect(actualDepartureTime.equals(null as any)).to.be.false;
        expect(actualDepartureTime.equals(undefined as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct timestamp', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T16:00:00Z');
        const actualDepartureTime = new ActualDepartureTime(timestamp);

        // Act
        const result = actualDepartureTime.timestamp;

        // Assert
        expect(result).to.deep.equal(timestamp);
      });

    });

  });

});

