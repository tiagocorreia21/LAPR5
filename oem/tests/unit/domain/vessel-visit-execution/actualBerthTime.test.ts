import 'reflect-metadata';
import { expect } from 'chai';
import { ActualBerthTime } from '../../../../src/domain/vessel-visit-execution/actualBerthTime';

describe('ActualBerthTime Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid ActualBerthTime with a valid date', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T11:00:00Z');

        // Act
        const actualBerthTime = new ActualBerthTime(timestamp);

        // Assert
        expect(actualBerthTime).to.not.be.undefined;
        expect(actualBerthTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualBerthTime with current date', () => {
        // Arrange
        const timestamp = new Date();

        // Act
        const actualBerthTime = new ActualBerthTime(timestamp);

        // Assert
        expect(actualBerthTime).to.not.be.undefined;
        expect(actualBerthTime.timestamp.getTime()).to.equal(timestamp.getTime());
      });

      it('should create ActualBerthTime with past date', () => {
        // Arrange
        const timestamp = new Date('2020-06-15T08:30:00Z');

        // Act
        const actualBerthTime = new ActualBerthTime(timestamp);

        // Assert
        expect(actualBerthTime).to.not.be.undefined;
        expect(actualBerthTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualBerthTime with future date', () => {
        // Arrange
        const timestamp = new Date('2027-01-01T00:00:00Z');

        // Act
        const actualBerthTime = new ActualBerthTime(timestamp);

        // Assert
        expect(actualBerthTime).to.not.be.undefined;
        expect(actualBerthTime.timestamp).to.deep.equal(timestamp);
      });

      it('should preserve milliseconds precision', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T11:00:00.456Z');

        // Act
        const actualBerthTime = new ActualBerthTime(timestamp);

        // Assert
        expect(actualBerthTime).to.not.be.undefined;
        expect(actualBerthTime.timestamp.getMilliseconds()).to.equal(456);
      });

      it('should handle different timezones correctly', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T11:00:00+01:00');

        // Act
        const actualBerthTime = new ActualBerthTime(timestamp);

        // Assert
        expect(actualBerthTime).to.not.be.undefined;
        expect(actualBerthTime.timestamp.getTime()).to.equal(timestamp.getTime());
      });

    });

    describe('value object equality', () => {

      it('should be equal when timestamps are the same', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T11:00:00Z');
        const actualBerthTime1 = new ActualBerthTime(timestamp);
        const actualBerthTime2 = new ActualBerthTime(timestamp);

        // Act & Assert
        expect(actualBerthTime1.equals(actualBerthTime2)).to.be.true;
      });

      it('should not be equal when timestamps differ by milliseconds', () => {
        // Arrange
        const actualBerthTime1 = new ActualBerthTime(new Date('2025-12-21T11:00:00.000Z'));
        const actualBerthTime2 = new ActualBerthTime(new Date('2025-12-21T11:00:00.001Z'));

        // Act & Assert
        expect(actualBerthTime1.equals(actualBerthTime2)).to.be.false;
      });

      it('should not be equal when timestamps are different', () => {
        // Arrange
        const actualBerthTime1 = new ActualBerthTime(new Date('2025-12-21T11:00:00Z'));
        const actualBerthTime2 = new ActualBerthTime(new Date('2025-12-21T12:00:00Z'));

        // Act & Assert
        expect(actualBerthTime1.equals(actualBerthTime2)).to.be.false;
      });

      it('should not be equal when compared with null or undefined', () => {
        // Arrange
        const actualBerthTime = new ActualBerthTime(new Date());

        // Act & Assert
        expect(actualBerthTime.equals(null as any)).to.be.false;
        expect(actualBerthTime.equals(undefined as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct timestamp', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T11:00:00Z');
        const actualBerthTime = new ActualBerthTime(timestamp);

        // Act
        const result = actualBerthTime.timestamp;

        // Assert
        expect(result).to.deep.equal(timestamp);
      });

    });

  });

});

