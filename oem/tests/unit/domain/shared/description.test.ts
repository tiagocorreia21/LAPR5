import 'reflect-metadata';
import { expect } from 'chai';
import { Description } from '../../../../src/domain/shared/description';

describe('Description Value Object', () => {

  describe('create', () => {

    it('should create a valid Description with a simple string', () => {
      // Arrange
      const descriptionString = 'This is a simple description';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should create a valid Description with a single character', () => {
      // Arrange
      const descriptionString = 'A';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should create a valid Description with special characters', () => {
      // Arrange
      const descriptionString = 'Description with special chars: @#$%^&*()_+-=[]{}|;:\'",.<>?/~`';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should create a valid Description with numbers', () => {
      // Arrange
      const descriptionString = 'Product code: 12345-67890';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should create a valid Description with multiline text', () => {
      // Arrange
      const descriptionString = 'Line 1\nLine 2\nLine 3';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should create a valid Description with a long string', () => {
      // Arrange
      const descriptionString = 'A'.repeat(5000);

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should create a valid Description with Unicode characters', () => {
      // Arrange
      const descriptionString = 'Descrição com acentos: áéíóú ñ ç 中文 日本語 한글';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should fail when description is an empty string', () => {
      // Arrange
      const descriptionString = '';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Description cannot be empty.');
    });

    it('should fail when description is null', () => {
      // Arrange
      const descriptionString = null as any;

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('description');
    });

    it('should fail when description is undefined', () => {
      // Arrange
      const descriptionString = undefined as any;

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('description');
    });

  });

  describe('description getter', () => {

    it('should return the correct description value', () => {
      // Arrange
      const descriptionString = 'Test Description';
      const description = Description.create(descriptionString).getValue();

      // Act
      const value = description.description;

      // Assert
      expect(value).to.equal(descriptionString);
    });

    it('should return description value for a complex string', () => {
      // Arrange
      const descriptionString = 'Complex description with\nmultiple lines\tand tabs.';
      const description = Description.create(descriptionString).getValue();

      // Act
      const value = description.description;

      // Assert
      expect(value).to.equal(descriptionString);
    });

  });

  describe('equals', () => {

    it('should return true for two Description objects with the same value', () => {
      // Arrange
      const descriptionString = 'Same Description';
      const description1 = Description.create(descriptionString).getValue();
      const description2 = Description.create(descriptionString).getValue();

      // Act
      const areEqual = description1.equals(description2);

      // Assert
      expect(areEqual).to.be.true;
    });

    it('should return false for two Description objects with different values', () => {
      // Arrange
      const description1 = Description.create('Description One').getValue();
      const description2 = Description.create('Description Two').getValue();

      // Act
      const areEqual = description1.equals(description2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return true for descriptions with identical multiline content', () => {
      // Arrange
      const descriptionString = 'Line 1\nLine 2\nLine 3';
      const description1 = Description.create(descriptionString).getValue();
      const description2 = Description.create(descriptionString).getValue();

      // Act
      const areEqual = description1.equals(description2);

      // Assert
      expect(areEqual).to.be.true;
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const description = Description.create('Test Description').getValue();

      // Act
      const areEqual = description.equals(null as any);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with undefined', () => {
      // Arrange
      const description = Description.create('Test Description').getValue();

      // Act
      const areEqual = description.equals(undefined as any);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should be case-sensitive when comparing', () => {
      // Arrange
      const description1 = Description.create('Test Description').getValue();
      const description2 = Description.create('test description').getValue();

      // Act
      const areEqual = description1.equals(description2);

      // Assert
      expect(areEqual).to.be.false;
    });

  });

  describe('validateDescription (implicit testing)', () => {

    it('should handle whitespace-only strings', () => {
      // Arrange
      const descriptionString = '   ';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      // Current implementation allows whitespace-only strings
      // This test documents the current behavior
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should preserve leading and trailing whitespace', () => {
      // Arrange
      const descriptionString = '  Test Description  ';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should handle tab characters', () => {
      // Arrange
      const descriptionString = '\tIndented description';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should handle newline characters', () => {
      // Arrange
      const descriptionString = 'First line\nSecond line';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

  });

  describe('edge cases', () => {

    it('should handle very long descriptions', () => {
      // Arrange
      const descriptionString = 'Long description. '.repeat(1000);

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should handle HTML-like content', () => {
      // Arrange
      const descriptionString = '<div>HTML content</div>';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should handle JSON-like content', () => {
      // Arrange
      const descriptionString = '{"key": "value"}';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

    it('should handle URLs', () => {
      // Arrange
      const descriptionString = 'Visit https://example.com for more info';

      // Act
      const result = Description.create(descriptionString);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description).to.equal(descriptionString);
    });

  });

});
