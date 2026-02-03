import 'reflect-metadata';
import { expect } from 'chai';
import { ActualUnberthTime } from '../../../../src/domain/vessel-visit-execution/actualUnberthTime';

describe('ActualUnberthTime Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid ActualUnberthTime with a valid date', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T15:00:00Z');

        // Act
        const actualUnberthTime = new ActualUnberthTime(timestamp);

        // Assert
        expect(actualUnberthTime).to.not.be.undefined;
        expect(actualUnberthTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualUnberthTime with current date', () => {
        // Arrange
        const timestamp = new Date();

        // Act
        const actualUnberthTime = new ActualUnberthTime(timestamp);

        // Assert
        expect(actualUnberthTime).to.not.be.undefined;
        expect(actualUnberthTime.timestamp.getTime()).to.equal(timestamp.getTime());
      });

      it('should create ActualUnberthTime with past date', () => {
        // Arrange
        const timestamp = new Date('2024-05-10T14:30:00Z');

        // Act
        const actualUnberthTime = new ActualUnberthTime(timestamp);

        // Assert
        expect(actualUnberthTime).to.not.be.undefined;
        expect(actualUnberthTime.timestamp).to.deep.equal(timestamp);
      });

      it('should create ActualUnberthTime with future date', () => {
        // Arrange
        const timestamp = new Date('2028-03-15T18:00:00Z');

        // Act
        const actualUnberthTime = new ActualUnberthTime(timestamp);

        // Assert
        expect(actualUnberthTime).to.not.be.undefined;
        expect(actualUnberthTime.timestamp).to.deep.equal(timestamp);
      });

      it('should preserve milliseconds precision', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T15:00:00.789Z');

        // Act
        const actualUnberthTime = new ActualUnberthTime(timestamp);

        // Assert
        expect(actualUnberthTime).to.not.be.undefined;
        expect(actualUnberthTime.timestamp.getMilliseconds()).to.equal(789);
      });

    });

    describe('value object equality', () => {

      it('should be equal when timestamps are the same', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T15:00:00Z');
        const actualUnberthTime1 = new ActualUnberthTime(timestamp);
        const actualUnberthTime2 = new ActualUnberthTime(timestamp);

        // Act & Assert
        expect(actualUnberthTime1.equals(actualUnberthTime2)).to.be.true;
      });

      it('should not be equal when timestamps are different', () => {
        // Arrange
        const actualUnberthTime1 = new ActualUnberthTime(new Date('2025-12-21T15:00:00Z'));
        const actualUnberthTime2 = new ActualUnberthTime(new Date('2025-12-21T15:30:00Z'));

        // Act & Assert
        expect(actualUnberthTime1.equals(actualUnberthTime2)).to.be.false;
      });

      it('should not be equal when compared with null or undefined', () => {
        // Arrange
        const actualUnberthTime = new ActualUnberthTime(new Date());

        // Act & Assert
        expect(actualUnberthTime.equals(null as any)).to.be.false;
        expect(actualUnberthTime.equals(undefined as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct timestamp', () => {
        // Arrange
        const timestamp = new Date('2025-12-21T15:00:00Z');
        const actualUnberthTime = new ActualUnberthTime(timestamp);

        // Act
        const result = actualUnberthTime.timestamp;

        // Assert
        expect(result).to.deep.equal(timestamp);
      });

    });

  });

});

