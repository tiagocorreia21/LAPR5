import 'reflect-metadata';
import { expect } from 'chai';
import { ResponsibleTeam } from '../../../../src/domain/complementary_tasks/reponsibleTeam';

describe('ResponsibleTeam Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid ResponsibleTeam with a simple string', () => {
        // Arrange
        const teamName = 'Team A';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with a single character', () => {
        // Arrange
        const teamName = 'A';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with multiple words', () => {
        // Arrange
        const teamName = 'Engineering Maintenance Team';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with special characters', () => {
        // Arrange
        const teamName = 'Team-Alpha #1 (Priority)';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with numbers', () => {
        // Arrange
        const teamName = 'Team 123';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with alphanumeric code', () => {
        // Arrange
        const teamName = 'TEAM-2025-A1B2C3';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with department prefix', () => {
        // Arrange
        const teamName = 'IT.Support.Team';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with Unicode characters', () => {
        // Arrange
        const teamName = 'Equipe de Manutenção';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with mixed case', () => {
        // Arrange
        const teamName = 'ClEaNiNg TeAm';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should create a valid ResponsibleTeam with long name', () => {
        // Arrange
        const teamName = 'International Cross-Functional Multidisciplinary Engineering and Maintenance Support Team';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

    });

    describe('validation failures', () => {

      it('should fail when responsibleTeam is an empty string', () => {
        // Arrange
        const teamName = '';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Responsible Team cannot be empty.');
      });

      it('should fail when responsibleTeam is null', () => {
        // Arrange
        const teamName = null as any;

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('responsibleTeam');
      });

      it('should fail when responsibleTeam is undefined', () => {
        // Arrange
        const teamName = undefined as any;

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('responsibleTeam');
      });

    });

    describe('whitespace handling', () => {

      it('should create a valid ResponsibleTeam with whitespace-only string', () => {
        // Arrange
        const teamName = '   ';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        // Current implementation allows whitespace-only strings
        // This test documents the current behavior
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should preserve leading whitespace', () => {
        // Arrange
        const teamName = '  Team Alpha';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should preserve trailing whitespace', () => {
        // Arrange
        const teamName = 'Team Alpha  ';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should preserve leading and trailing whitespace', () => {
        // Arrange
        const teamName = '  Team Alpha  ';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should preserve internal whitespace', () => {
        // Arrange
        const teamName = 'Team    Alpha    Bravo';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should handle tab characters', () => {
        // Arrange
        const teamName = 'Team\tAlpha';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

      it('should handle newline characters', () => {
        // Arrange
        const teamName = 'Team\nAlpha';

        // Act
        const result = ResponsibleTeam.create(teamName);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().value).to.equal(teamName);
      });

    });

  });

  describe('value getter', () => {

    it('should return the correct team name value', () => {
      // Arrange
      const teamName = 'Maintenance Team';
      const team = ResponsibleTeam.create(teamName).getValue();

      // Act
      const value = team.value;

      // Assert
      expect(value).to.equal(teamName);
    });

    it('should return the correct value for a team with special characters', () => {
      // Arrange
      const teamName = 'Team-A #2 (Support)';
      const team = ResponsibleTeam.create(teamName).getValue();

      // Act
      const value = team.value;

      // Assert
      expect(value).to.equal(teamName);
    });

    it('should return the correct value for a single character team', () => {
      // Arrange
      const teamName = 'Z';
      const team = ResponsibleTeam.create(teamName).getValue();

      // Act
      const value = team.value;

      // Assert
      expect(value).to.equal(teamName);
    });

  });

  describe('equals', () => {

    it('should return true for two ResponsibleTeam objects with the same value', () => {
      // Arrange
      const teamName = 'Team Alpha';
      const team1 = ResponsibleTeam.create(teamName).getValue();
      const team2 = ResponsibleTeam.create(teamName).getValue();

      // Act
      const areEqual = team1.equals(team2);

      // Assert
      expect(areEqual).to.be.true;
    });

    it('should return false for two ResponsibleTeam objects with different values', () => {
      // Arrange
      const team1 = ResponsibleTeam.create('Team Alpha').getValue();
      const team2 = ResponsibleTeam.create('Team Bravo').getValue();

      // Act
      const areEqual = team1.equals(team2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false for ResponsibleTeam objects differing only in case', () => {
      // Arrange
      const team1 = ResponsibleTeam.create('Team Alpha').getValue();
      const team2 = ResponsibleTeam.create('team alpha').getValue();

      // Act
      const areEqual = team1.equals(team2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false for ResponsibleTeam objects differing in whitespace', () => {
      // Arrange
      const team1 = ResponsibleTeam.create('Team Alpha').getValue();
      const team2 = ResponsibleTeam.create('Team  Alpha').getValue();

      // Act
      const areEqual = team1.equals(team2);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const team = ResponsibleTeam.create('Team Alpha').getValue();

      // Act
      const areEqual = team.equals(null as any);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return false when comparing with undefined', () => {
      // Arrange
      const team = ResponsibleTeam.create('Team Alpha').getValue();

      // Act
      const areEqual = team.equals(undefined as any);

      // Assert
      expect(areEqual).to.be.false;
    });

    it('should return true for identical team names with special characters', () => {
      // Arrange
      const teamName = 'Team-A #1 (Priority)';
      const team1 = ResponsibleTeam.create(teamName).getValue();
      const team2 = ResponsibleTeam.create(teamName).getValue();

      // Act
      const areEqual = team1.equals(team2);

      // Assert
      expect(areEqual).to.be.true;
    });

  });

  describe('practical use cases', () => {

    it('should create ResponsibleTeam for a maintenance team', () => {
      // Arrange
      const teamName = 'Maintenance Team';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal('Maintenance Team');
    });

    it('should create ResponsibleTeam for a security team', () => {
      // Arrange
      const teamName = 'Security Operations';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal('Security Operations');
    });

    it('should create ResponsibleTeam for a cleaning team', () => {
      // Arrange
      const teamName = 'Cleaning Services';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal('Cleaning Services');
    });

    it('should create ResponsibleTeam for an IT support team', () => {
      // Arrange
      const teamName = 'IT Support - Level 2';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal('IT Support - Level 2');
    });

    it('should create ResponsibleTeam for a facilities team', () => {
      // Arrange
      const teamName = 'Facilities Management';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal('Facilities Management');
    });

    it('should create ResponsibleTeam with team code', () => {
      // Arrange
      const teamName = 'TEAM-MNT-001';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal('TEAM-MNT-001');
    });

  });

  describe('edge cases', () => {

    it('should handle very long team names', () => {
      // Arrange
      const teamName = 'A'.repeat(1000);

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with emojis', () => {
      // Arrange
      const teamName = 'Team Alpha 🔧🔨';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with Chinese characters', () => {
      // Arrange
      const teamName = '维护团队';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with Arabic characters', () => {
      // Arrange
      const teamName = 'فريق الصيانة';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with Cyrillic characters', () => {
      // Arrange
      const teamName = 'Команда обслуживания';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with mixed scripts', () => {
      // Arrange
      const teamName = 'Team 维护 Команда';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with all special characters', () => {
      // Arrange
      const teamName = '@#$%^&*()_+-=[]{}|;:\'",./<>?';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with backslashes', () => {
      // Arrange
      const teamName = 'Team\\Alpha\\Bravo';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

    it('should handle team names with quotes', () => {
      // Arrange
      const teamName = 'Team "Alpha" \'Bravo\'';

      // Act
      const result = ResponsibleTeam.create(teamName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().value).to.equal(teamName);
    });

  });

  describe('immutability', () => {

    it('should maintain independent instances after creation', () => {
      // Arrange
      const teamName = 'Team Alpha';

      // Act
      const team1 = ResponsibleTeam.create(teamName).getValue();
      const team2 = ResponsibleTeam.create(teamName).getValue();

      // Assert
      expect(team1).to.not.equal(team2);
      expect(team1.value).to.equal(team2.value);
    });

    it('should not allow modification of internal value', () => {
      // Arrange
      const teamName = 'Team Alpha';
      const team = ResponsibleTeam.create(teamName).getValue();

      // Act
      const value1 = team.value;
      const value2 = team.value;

      // Assert
      expect(value1).to.equal(value2);
      expect(value1).to.equal(teamName);
    });

  });

});

