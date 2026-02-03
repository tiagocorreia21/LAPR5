import 'reflect-metadata';
import { expect } from 'chai';
import { TimeRange } from '../../../../src/domain/shared/timeRange';

describe('TimeRange Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid TimeRange with same date and different times', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().startDate).to.equal(startDate);
        expect(result.getValue().endDate).to.equal(endDate);
        expect(result.getValue().startTime).to.equal(startTime);
        expect(result.getValue().endTime).to.equal(endTime);
      });

      it('should create a valid TimeRange with different dates', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-20');
        const startTime = '14:30';
        const endTime = '10:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().startDate).to.equal(startDate);
        expect(result.getValue().endDate).to.equal(endDate);
        expect(result.getValue().startTime).to.equal(startTime);
        expect(result.getValue().endTime).to.equal(endTime);
      });

      it('should create a valid TimeRange with midnight times', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '00:00';
        const endTime = '23:59';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().startTime).to.equal(startTime);
        expect(result.getValue().endTime).to.equal(endTime);
      });

      it('should create a valid TimeRange with single digit hours', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '9:30';
        const endTime = '17:45';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().startTime).to.equal(startTime);
        expect(result.getValue().endTime).to.equal(endTime);
      });

      it('should create a valid TimeRange spanning multiple days', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-02-20');
        const startTime = '08:00';
        const endTime = '18:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().startDate).to.equal(startDate);
        expect(result.getValue().endDate).to.equal(endDate);
      });

      it('should create a valid TimeRange with minutes at 00', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '10:00';
        const endTime = '11:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isSuccess).to.be.true;
      });

      it('should create a valid TimeRange with consecutive minutes on same date', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '10:00';
        const endTime = '10:01';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isSuccess).to.be.true;
      });

    });

    describe('null or undefined validation', () => {

      it('should fail when startDate is null', () => {
        // Arrange
        const startDate = null as any;
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('startDate');
      });

      it('should fail when endDate is null', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = null as any;
        const startTime = '09:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('endDate');
      });

      it('should fail when startTime is null', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = null as any;
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('startTime');
      });

      it('should fail when endTime is null', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = null as any;

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('endTime');
      });

      it('should fail when startDate is undefined', () => {
        // Arrange
        const startDate = undefined as any;
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('startDate');
      });

      it('should fail when all parameters are null', () => {
        // Arrange
        const startDate = null as any;
        const endDate = null as any;
        const startTime = null as any;
        const endTime = null as any;

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
      });

    });

    describe('date validation', () => {

      it('should fail when endDate is before startDate', () => {
        // Arrange
        const startDate = new Date('2025-01-20');
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End date cannot be before start date');
      });

      it('should fail when endDate is significantly before startDate', () => {
        // Arrange
        const startDate = new Date('2025-12-31');
        const endDate = new Date('2025-01-01');
        const startTime = '09:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End date cannot be before start date');
      });

    });

    describe('time format validation', () => {

      it('should fail when startTime has invalid format (missing colon)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '0900';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Start time must be in HH:mm format');
      });

      it('should fail when endTime has invalid format (missing colon)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = '1700';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End time must be in HH:mm format');
      });

      it('should fail when startTime has invalid hour (24)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '24:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Start time must be in HH:mm format');
      });

      it('should fail when startTime has invalid hour (25)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '25:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Start time must be in HH:mm format');
      });

      it('should fail when startTime has invalid minutes (60)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09:60';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Start time must be in HH:mm format');
      });

      it('should fail when endTime has invalid minutes (99)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = '17:99';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End time must be in HH:mm format');
      });

      it('should fail when startTime has invalid format (only hour)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Start time must be in HH:mm format');
      });

      it('should fail when startTime has invalid format (HH:mm:ss)', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09:00:00';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Start time must be in HH:mm format');
      });

      it('should fail when startTime is empty string', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '';
        const endTime = '17:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Start time must be in HH:mm format');
      });

      it('should fail when endTime contains letters', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '09:00';
        const endTime = 'AB:CD';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End time must be in HH:mm format');
      });

    });

    describe('time order validation (same date)', () => {

      it('should fail when endTime equals startTime on same date', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '10:00';
        const endTime = '10:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End time must be after start time when dates are the same');
      });

      it('should fail when endTime is before startTime on same date', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '17:00';
        const endTime = '09:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End time must be after start time when dates are the same');
      });

      it('should fail when endTime is one minute before startTime on same date', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '10:30';
        const endTime = '10:29';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End time must be after start time when dates are the same');
      });

      it('should fail when times are at midnight and equal on same date', () => {
        // Arrange
        const startDate = new Date('2025-01-15');
        const endDate = new Date('2025-01-15');
        const startTime = '00:00';
        const endTime = '00:00';

        // Act
        const result = TimeRange.create(startDate, endDate, startTime, endTime);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('End time must be after start time when dates are the same');
      });

    });

  });

  describe('getters', () => {

    it('should return correct startDate', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-16');
      const startTime = '09:00';
      const endTime = '17:00';
      const timeRange = TimeRange.create(startDate, endDate, startTime, endTime).getValue();

      // Act
      const result = timeRange.startDate;

      // Assert
      expect(result).to.equal(startDate);
    });

    it('should return correct endDate', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-16');
      const startTime = '09:00';
      const endTime = '17:00';
      const timeRange = TimeRange.create(startDate, endDate, startTime, endTime).getValue();

      // Act
      const result = timeRange.endDate;

      // Assert
      expect(result).to.equal(endDate);
    });

    it('should return correct startTime', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-16');
      const startTime = '09:30';
      const endTime = '17:45';
      const timeRange = TimeRange.create(startDate, endDate, startTime, endTime).getValue();

      // Act
      const result = timeRange.startTime;

      // Assert
      expect(result).to.equal(startTime);
    });

    it('should return correct endTime', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-16');
      const startTime = '09:30';
      const endTime = '17:45';
      const timeRange = TimeRange.create(startDate, endDate, startTime, endTime).getValue();

      // Act
      const result = timeRange.endTime;

      // Assert
      expect(result).to.equal(endTime);
    });

  });

  describe('equals', () => {

    it('should return true for two TimeRange objects with same values', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-16');
      const startTime = '09:00';
      const endTime = '17:00';
      const timeRange1 = TimeRange.create(startDate, endDate, startTime, endTime).getValue();
      const timeRange2 = TimeRange.create(startDate, endDate, startTime, endTime).getValue();

      // Act
      const areEqual = timeRange1.equals(timeRange2);

      // Assert
      expect(areEqual).to.be.true;
    });

    it('should return false for two TimeRange objects with different startDates', () => {
      // Arrange
      const startDate1 = new Date('2025-01-15');
      const startDate2 = new Date('2025-01-16');
      const endDate = new Date('2025-01-20');
      const startTime = '09:00';
      const endTime = '17:00';
      const timeRange1 = TimeRange.create(startDate1, endDate, startTime, endTime).getValue();
      const timeRange2 = TimeRange.create(startDate2, endDate, startTime, endTime).getValue();

      // Act
      const areEqual = timeRange1.equals(timeRange2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false for two TimeRange objects with different endDates', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate1 = new Date('2025-01-20');
      const endDate2 = new Date('2025-01-21');
      const startTime = '09:00';
      const endTime = '17:00';
      const timeRange1 = TimeRange.create(startDate, endDate1, startTime, endTime).getValue();
      const timeRange2 = TimeRange.create(startDate, endDate2, startTime, endTime).getValue();

      // Act
      const areEqual = timeRange1.equals(timeRange2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false for two TimeRange objects with different startTimes', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-20');
      const startTime1 = '09:00';
      const startTime2 = '10:00';
      const endTime = '17:00';
      const timeRange1 = TimeRange.create(startDate, endDate, startTime1, endTime).getValue();
      const timeRange2 = TimeRange.create(startDate, endDate, startTime2, endTime).getValue();

      // Act
      const areEqual = timeRange1.equals(timeRange2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false for two TimeRange objects with different endTimes', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-20');
      const startTime = '09:00';
      const endTime1 = '17:00';
      const endTime2 = '18:00';
      const timeRange1 = TimeRange.create(startDate, endDate, startTime, endTime1).getValue();
      const timeRange2 = TimeRange.create(startDate, endDate, startTime, endTime2).getValue();

      // Act
      const areEqual = timeRange1.equals(timeRange2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-16');
      const startTime = '09:00';
      const endTime = '17:00';
      const timeRange = TimeRange.create(startDate, endDate, startTime, endTime).getValue();

      // Act
      const areEqual = timeRange.equals(null as any);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with undefined', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-16');
      const startTime = '09:00';
      const endTime = '17:00';
      const timeRange = TimeRange.create(startDate, endDate, startTime, endTime).getValue();

      // Act
      const areEqual = timeRange.equals(undefined as any);

      // Assert
      expect(areEqual).to.be.false;
    });

  });

  describe('edge cases', () => {

    it('should handle dates at year boundaries', () => {
      // Arrange
      const startDate = new Date('2024-12-31');
      const endDate = new Date('2025-01-01');
      const startTime = '23:00';
      const endTime = '01:00';

      // Act
      const result = TimeRange.create(startDate, endDate, startTime, endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should handle leap year dates', () => {
      // Arrange
      const startDate = new Date('2024-02-29');
      const endDate = new Date('2024-03-01');
      const startTime = '10:00';
      const endTime = '11:00';

      // Act
      const result = TimeRange.create(startDate, endDate, startTime, endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should handle very distant future dates', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2099-12-31');
      const startTime = '00:00';
      const endTime = '23:59';

      // Act
      const result = TimeRange.create(startDate, endDate, startTime, endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should handle times with leading zero in single digit format', () => {
      // Arrange
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-01-15');
      const startTime = '09:05';
      const endTime = '09:06';

      // Act
      const result = TimeRange.create(startDate, endDate, startTime, endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

  });

});

