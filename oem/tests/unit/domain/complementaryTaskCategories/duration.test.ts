import 'reflect-metadata';
import { expect } from 'chai';
import { Duration } from '../../../../src/domain/complementaryTaskCategories/duration';

describe('Duration Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid Duration with a positive integer', () => {
        // Arrange
        const durationValue = 60;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should create a valid Duration with value 1', () => {
        // Arrange
        const durationValue = 1;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should create a valid Duration with a large number', () => {
        // Arrange
        const durationValue = 999999;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should create a valid Duration with a decimal number', () => {
        // Arrange
        const durationValue = 30.5;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should create a valid Duration with a small decimal number', () => {
        // Arrange
        const durationValue = 0.5;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should create a valid Duration with a very small positive number', () => {
        // Arrange
        const durationValue = 0.001;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should create a valid Duration with a typical task duration (120 minutes)', () => {
        // Arrange
        const durationValue = 120;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

    });

    describe('zero validation', () => {

      it('should fail when duration is zero', () => {
        // Arrange
        const durationValue = 0;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be greater than zero.');
      });

      it('should fail when duration is 0.0', () => {
        // Arrange
        const durationValue = 0.0;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be greater than zero.');
      });

    });

    describe('negative validation', () => {

      it('should fail when duration is negative', () => {
        // Arrange
        const durationValue = -10;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a non-negative number.');
      });

      it('should fail when duration is -1', () => {
        // Arrange
        const durationValue = -1;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a non-negative number.');
      });

      it('should fail when duration is a negative decimal', () => {
        // Arrange
        const durationValue = -0.5;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a non-negative number.');
      });

      it('should fail when duration is a large negative number', () => {
        // Arrange
        const durationValue = -999999;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a non-negative number.');
      });

    });

    describe('null or undefined validation', () => {

      it('should fail when duration is null', () => {
        // Arrange
        const durationValue = null as any;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('duration');
      });

      it('should fail when duration is undefined', () => {
        // Arrange
        const durationValue = undefined as any;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('duration');
      });

    });

    describe('special numeric values', () => {

      it('should handle Number.MAX_VALUE', () => {
        // Arrange
        const durationValue = Number.MAX_VALUE;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should handle Number.MIN_VALUE (positive near-zero)', () => {
        // Arrange
        const durationValue = Number.MIN_VALUE;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration).to.equal(durationValue);
      });

      it('should fail when duration is NaN', () => {
        // Arrange
        const durationValue = NaN;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a valid number.');
      });

      it('should handle Infinity', () => {
        // Arrange
        const durationValue = Infinity;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        // Infinity is > 0, so it should pass validation
        // This test documents the current behavior
        expect(result.isSuccess).to.be.true;
      });

      it('should fail when duration is negative Infinity', () => {
        // Arrange
        const durationValue = -Infinity;

        // Act
        const result = Duration.create(durationValue);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a non-negative number.');
      });

    });

  });

  describe('duration getter', () => {

    it('should return the correct duration value', () => {
      // Arrange
      const durationValue = 45;
      const duration = Duration.create(durationValue).getValue();

      // Act
      const value = duration.duration;

      // Assert
      expect(value).to.equal(durationValue);
    });

    it('should return the correct duration value for a decimal', () => {
      // Arrange
      const durationValue = 30.75;
      const duration = Duration.create(durationValue).getValue();

      // Act
      const value = duration.duration;

      // Assert
      expect(value).to.equal(durationValue);
    });

    it('should return the correct duration value for value 1', () => {
      // Arrange
      const durationValue = 1;
      const duration = Duration.create(durationValue).getValue();

      // Act
      const value = duration.duration;

      // Assert
      expect(value).to.equal(durationValue);
    });

  });

  describe('equals', () => {

    it('should return true for two Duration objects with the same value', () => {
      // Arrange
      const durationValue = 60;
      const duration1 = Duration.create(durationValue).getValue();
      const duration2 = Duration.create(durationValue).getValue();

      // Act
      const areEqual = duration1.equals(duration2);

      // Assert
      expect(areEqual).to.be.true;
    });

    it('should return false for two Duration objects with different values', () => {
      // Arrange
      const duration1 = Duration.create(30).getValue();
      const duration2 = Duration.create(60).getValue();

      // Act
      const areEqual = duration1.equals(duration2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return true for two Duration objects with same decimal values', () => {
      // Arrange
      const durationValue = 45.5;
      const duration1 = Duration.create(durationValue).getValue();
      const duration2 = Duration.create(durationValue).getValue();

      // Act
      const areEqual = duration1.equals(duration2);

      // Assert
      expect(areEqual).to.be.true;
    });

    it('should return false for slightly different decimal values', () => {
      // Arrange
      const duration1 = Duration.create(45.5).getValue();
      const duration2 = Duration.create(45.6).getValue();

      // Act
      const areEqual = duration1.equals(duration2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const duration = Duration.create(60).getValue();

      // Act
      const areEqual = duration.equals(null as any);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with undefined', () => {
      // Arrange
      const duration = Duration.create(60).getValue();

      // Act
      const areEqual = duration.equals(undefined as any);

      // Assert
      expect(areEqual).to.be.false;
    });

  });

  describe('validateDuration (implicit testing)', () => {

    it('should allow fractional durations representing partial units', () => {
      // Arrange
      const durationValue = 15.25; // e.g., 15.25 minutes

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should allow very precise fractional durations', () => {
      // Arrange
      const durationValue = 0.123456789;

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

  });

  describe('practical use cases', () => {

    it('should create Duration for a 5-minute task', () => {
      // Arrange
      const durationValue = 5;

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(5);
    });

    it('should create Duration for a 30-minute task', () => {
      // Arrange
      const durationValue = 30;

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(30);
    });

    it('should create Duration for a 1-hour task (60 minutes)', () => {
      // Arrange
      const durationValue = 60;

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(60);
    });

    it('should create Duration for a 2-hour task (120 minutes)', () => {
      // Arrange
      const durationValue = 120;

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(120);
    });

    it('should create Duration for a full-day task (480 minutes)', () => {
      // Arrange
      const durationValue = 480; // 8 hours

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(480);
    });

    it('should create Duration for a 15-second task (0.25 minutes)', () => {
      // Arrange
      const durationValue = 0.25;

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(0.25);
    });

  });

  describe('edge cases', () => {

    it('should handle floating point precision issues', () => {
      // Arrange
      const durationValue = 0.1 + 0.2; // JavaScript: 0.30000000000000004

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.be.closeTo(0.3, 0.0001);
    });

    it('should create Duration with a number that is technically zero but represented as -0', () => {
      // Arrange
      const durationValue = -0;

      // Act
      const result = Duration.create(durationValue);

      // Assert
      // -0 === 0 in JavaScript, so it should fail as zero
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Duration must be greater than zero.');
    });

    it('should handle very large duration values (days)', () => {
      // Arrange
      const durationValue = 1440 * 365; // 1 year in minutes

      // Act
      const result = Duration.create(durationValue);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(525600);
    });

  });

});
