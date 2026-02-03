import 'reflect-metadata';
import { expect } from 'chai';
import { DepartureDelay } from '../../../../src/domain/vessel-visit-execution/departureDelay';

describe('DepartureDelay Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid DepartureDelay with zero', () => {
        // Arrange
        const value = 0;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid DepartureDelay with positive value', () => {
        // Arrange
        const value = 45;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid DepartureDelay with negative value (early departure)', () => {
        // Arrange
        const value = -20;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid DepartureDelay with large positive delay', () => {
        // Arrange
        const value = 180;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid DepartureDelay with decimal value', () => {
        // Arrange
        const value = 22.5;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid DepartureDelay with very small delay', () => {
        // Arrange
        const value = 0.5;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

    });

    describe('null and undefined validation', () => {

      it('should fail when value is null', () => {
        // Arrange
        const value = null as any;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('departureDelay');
      });

      it('should fail when value is undefined', () => {
        // Arrange
        const value = undefined as any;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('departureDelay');
      });

    });

    describe('value object equality', () => {

      it('should be equal when values are the same', () => {
        // Arrange
        const departureDelay1 = DepartureDelay.create(45).getValue();
        const departureDelay2 = DepartureDelay.create(45).getValue();

        // Act & Assert
        expect(departureDelay1.equals(departureDelay2)).to.be.true;
      });

      it('should not be equal when values are different', () => {
        // Arrange
        const departureDelay1 = DepartureDelay.create(45).getValue();
        const departureDelay2 = DepartureDelay.create(60).getValue();

        // Act & Assert
        expect(departureDelay1.equals(departureDelay2)).to.be.false;
      });

      it('should not be equal when compared with null', () => {
        // Arrange
        const departureDelay = DepartureDelay.create(45).getValue();

        // Act & Assert
        expect(departureDelay.equals(null as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct value', () => {
        // Arrange
        const value = 60;
        const departureDelay = DepartureDelay.create(value).getValue();

        // Act
        const result = departureDelay.value;

        // Assert
        expect(result).to.equal(value);
      });

    });

    describe('realistic scenarios', () => {

      it('should handle on-time departure (zero delay)', () => {
        // Arrange
        const value = 0;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(0);
      });

      it('should handle minor delay of 10 minutes', () => {
        // Arrange
        const value = 10;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(10);
      });

      it('should handle major delay of 3 hours', () => {
        // Arrange
        const value = 180;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(180);
      });

      it('should handle early departure (negative delay)', () => {
        // Arrange
        const value = -5;

        // Act
        const result = DepartureDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(-5);
      });

    });

  });

});

