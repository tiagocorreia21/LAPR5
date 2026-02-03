import 'reflect-metadata';
import { expect } from 'chai';
import { ArrivalDelay } from '../../../../src/domain/vessel-visit-execution/arrivalDelay';

describe('ArrivalDelay Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid ArrivalDelay with zero', () => {
        // Arrange
        const value = 0;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid ArrivalDelay with positive value', () => {
        // Arrange
        const value = 30;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid ArrivalDelay with negative value (early arrival)', () => {
        // Arrange
        const value = -15;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid ArrivalDelay with large positive delay', () => {
        // Arrange
        const value = 240;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid ArrivalDelay with decimal value', () => {
        // Arrange
        const value = 15.5;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(value);
      });

      it('should create a valid ArrivalDelay with very small delay', () => {
        // Arrange
        const value = 0.1;

        // Act
        const result = ArrivalDelay.create(value);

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
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('arrivalDelay');
      });

      it('should fail when value is undefined', () => {
        // Arrange
        const value = undefined as any;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.contain('arrivalDelay');
      });

    });

    describe('value object equality', () => {

      it('should be equal when values are the same', () => {
        // Arrange
        const arrivalDelay1 = ArrivalDelay.create(30).getValue();
        const arrivalDelay2 = ArrivalDelay.create(30).getValue();

        // Act & Assert
        expect(arrivalDelay1.equals(arrivalDelay2)).to.be.true;
      });

      it('should not be equal when values are different', () => {
        // Arrange
        const arrivalDelay1 = ArrivalDelay.create(30).getValue();
        const arrivalDelay2 = ArrivalDelay.create(45).getValue();

        // Act & Assert
        expect(arrivalDelay1.equals(arrivalDelay2)).to.be.false;
      });

      it('should not be equal when compared with null', () => {
        // Arrange
        const arrivalDelay = ArrivalDelay.create(30).getValue();

        // Act & Assert
        expect(arrivalDelay.equals(null as any)).to.be.false;
      });

    });

    describe('getter method', () => {

      it('should return the correct value', () => {
        // Arrange
        const value = 45;
        const arrivalDelay = ArrivalDelay.create(value).getValue();

        // Act
        const result = arrivalDelay.value;

        // Assert
        expect(result).to.equal(value);
      });

    });

    describe('realistic scenarios', () => {

      it('should handle on-time arrival (zero delay)', () => {
        // Arrange
        const value = 0;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(0);
      });

      it('should handle slight delay of 5 minutes', () => {
        // Arrange
        const value = 5;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(5);
      });

      it('should handle significant delay of 2 hours', () => {
        // Arrange
        const value = 120;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(120);
      });

      it('should handle early arrival (negative delay)', () => {
        // Arrange
        const value = -10;

        // Act
        const result = ArrivalDelay.create(value);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(-10);
      });

    });

  });

});

