﻿import 'reflect-metadata';
import { expect } from 'chai';
import { Name } from '../../../../src/domain/shared/name';

describe('Name Value Object', () => {

  describe('create', () => {

    it('should create a valid Name with a simple string', () => {
      // Arrange
      const nameString = 'John Doe';

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(nameString);
    });

    it('should create a valid Name with a single character', () => {
      // Arrange
      const nameString = 'A';

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(nameString);
    });

    it('should create a valid Name with special characters', () => {
      // Arrange
      const nameString = 'José María O\'Connor-Smith';

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(nameString);
    });

    it('should create a valid Name with numbers', () => {
      // Arrange
      const nameString = 'Product 123';

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(nameString);
    });

    it('should create a valid Name with maximum length (255 characters)', () => {
      // Arrange
      const nameString = 'A'.repeat(255);

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(nameString);
    });

    it('should fail when name exceeds maximum length (256+ characters)', () => {
      // Arrange
      const nameString = 'A'.repeat(256);

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Name cannot exceed 255 characters.');
    });

    it('should fail when name is an empty string', () => {
      // Arrange
      const nameString = '';

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Name cannot be empty.');
    });

    it('should fail when name is null', () => {
      // Arrange
      const nameString = null as any;

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('name');
    });

    it('should fail when name is undefined', () => {
      // Arrange
      const nameString = undefined as any;

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('name');
    });

  });

  describe('value getter', () => {

    it('should return the correct name value', () => {
      // Arrange
      const nameString = 'Test Name';
      const name = Name.create(nameString).getValue();

      // Act
      const value = name.value;

      // Assert
      expect(value).to.equal(nameString);
    });

  });

  describe('equals', () => {

    it('should return true for two Name objects with the same value', () => {
      // Arrange
      const nameString = 'Same Name';
      const name1 = Name.create(nameString).getValue();
      const name2 = Name.create(nameString).getValue();

      // Act
      const areEqual = name1.equals(name2);

      // Assert
      expect(areEqual).to.be.true;
    });

    it('should return false for two Name objects with different values', () => {
      // Arrange
      const name1 = Name.create('Name One').getValue();
      const name2 = Name.create('Name Two').getValue();

      // Act
      const areEqual = name1.equals(name2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const name = Name.create('Test Name').getValue();

      // Act
      const areEqual = name.equals(null as any);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with undefined', () => {
      // Arrange
      const name = Name.create('Test Name').getValue();

      // Act
      const areEqual = name.equals(undefined as any);

      // Assert
      expect(areEqual).to.be.false;
    });

  });

  describe('validateName (implicit testing)', () => {

    it('should handle whitespace-only strings', () => {
      // Arrange
      const nameString = '   ';

      // Act
      const result = Name.create(nameString);

      // Assert
      // Current implementation allows whitespace-only strings
      // This test documents the current behavior
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(nameString);
    });

    it('should preserve leading and trailing whitespace', () => {
      // Arrange
      const nameString = '  Test Name  ';

      // Act
      const result = Name.create(nameString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(nameString);
    });

  });

});
