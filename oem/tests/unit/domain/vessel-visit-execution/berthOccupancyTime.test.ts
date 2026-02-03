import 'reflect-metadata';
import { expect } from 'chai';
import { BerthOccupancyTime } from '../../../../src/domain/vessel-visit-execution/berthOccupancyTime';

describe('BerthOccupancyTime Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid BerthOccupancyTime with zero', () => {
        // Arrange
        const value = 0;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid BerthOccupancyTime with positive integer', () => {
        // Arrange
        const value = 120;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid BerthOccupancyTime with decimal value', () => {
        // Arrange
        const value = 90.5;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid BerthOccupancyTime with large value', () => {
        // Arrange
        const value = 1440; // 24 hours

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid BerthOccupancyTime with very small value', () => {
        // Arrange
        const value = 0.1;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

    });

    describe('negative value validation', () => {

      it('should fail when value is negative', () => {
        // Arrange
        const value = -10;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('non-negative');
      });

      it('should fail when value is very small negative number', () => {
        // Arrange
        const value = -0.001;

        // Act
        const result = BerthOccupancyTime.create(value);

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
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('berthOccupancyTime');
      });

      it('should fail when value is undefined', () => {
        // Arrange
        const value = undefined as any;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('berthOccupancyTime');
      });

    });

    describe('value object equality', () => {

      it('should be equal when values are the same', () => {
        // Arrange
        const berthOccupancyTime1 = BerthOccupancyTime.create(120).getValue();
        const berthOccupancyTime2 = BerthOccupancyTime.create(120).getValue();

        // Act & Assert
        expect(berthOccupancyTime1.equals(berthOccupancyTime2)).to.be.true;
      });

      it('should not be equal when values are different', () => {
        // Arrange
        const berthOccupancyTime1 = BerthOccupancyTime.create(120).getValue();
        const berthOccupancyTime2 = BerthOccupancyTime.create(150).getValue();

        // Act & Assert
        expect(berthOccupancyTime1.equals(berthOccupancyTime2)).to.be.false;
      });

      it('should not be equal when compared with null', () => {
        // Arrange
        const berthOccupancyTime = BerthOccupancyTime.create(120).getValue();

        // Act & Assert
        expect(berthOccupancyTime.equals(null as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct value', () => {
        // Arrange
        const value = 150;
        const berthOccupancyTime = BerthOccupancyTime.create(value).getValue();

        // Act
        const result = berthOccupancyTime.value;

        // Assert
        expect(result).to.equal(value);
      });

    });

    describe('realistic scenarios', () => {

      it('should handle short berth occupancy (1 hour)', () => {
        // Arrange
        const value = 60;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(60);
      });

      it('should handle typical berth occupancy (4 hours)', () => {
        // Arrange
        const value = 240;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(240);
      });

      it('should handle extended berth occupancy (12 hours)', () => {
        // Arrange
        const value = 720;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(720);
      });

      it('should handle full day berth occupancy (24 hours)', () => {
        // Arrange
        const value = 1440;

        // Act
        const result = BerthOccupancyTime.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(1440);
      });

    });

  });

});

