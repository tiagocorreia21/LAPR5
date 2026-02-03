/**
 * Testes funcionais de caixa opaca com SUT = classe
 * 
 * Unit tests for Incident domain class
 * Testing the class in isolation without dependencies
 */

import { expect } from 'chai';
import { Incident } from '../../src/domain/incidents/incident';
import { UniqueEntityID } from '../../src/core/domain/UniqueEntityID';
import IIncidentDTO from '../../src/dto/IIncidentDTO';

describe('Incident - Domain Class Tests (SUT = Class)', () => {

  describe('Create Incident', () => {
    
    it('should create a valid incident with all required fields', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-001',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Equipment failure in loading area',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      const incident = result.getValue();
      expect(incident.identifier.value).to.equal('INC-2026-001');
      expect(incident.severity.value).to.equal('Major');
      expect(incident.description.value).to.equal('Equipment failure in loading area');
      expect(incident.responsibleUserId).to.equal('user-001');
      expect(incident.status.value).to.equal('ACTIVE');
      expect(incident.isActive).to.be.true;
      expect(incident.isResolved).to.be.false;
    });

    it('should create incident with end time and calculate duration', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const startTime = new Date('2026-01-04T10:00:00Z');
      const endTime = new Date('2026-01-04T12:30:00Z');
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-002',
        incidentTypeId,
        startTime,
        endTime,
        severity: 'Critical',
        description: 'Power outage affecting crane operations',
        responsibleUserId: 'user-002',
        status: 'RESOLVED'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      const incident = result.getValue();
      expect(incident.endTime).to.exist;
      expect(incident.duration).to.equal(150); // 2.5 hours = 150 minutes
      expect(incident.isResolved).to.be.true;
    });

    it('should create incident with affected VVEs', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-003',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Minor',
        description: 'Delay in cargo inspection',
        responsibleUserId: 'user-003',
        status: 'ACTIVE',
        affectedVVEs: ['VVE-2026-001', 'VVE-2026-002']
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      const incident = result.getValue();
      expect(incident.affectedVVEs).to.have.lengthOf(2);
      expect(incident.affectedVVEs).to.include('VVE-2026-001');
      expect(incident.affectedVVEs).to.include('VVE-2026-002');
    });

    it('should create incident affecting all ongoing VVEs', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-004',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Critical',
        description: 'Port-wide system failure',
        responsibleUserId: 'user-004',
        status: 'ACTIVE',
        affectsAllOngoing: true
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      const incident = result.getValue();
      expect(incident.affectsAllOngoing).to.be.true;
    });

    it('should create incident affecting upcoming VVEs', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-005',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Weather alert affecting future operations',
        responsibleUserId: 'user-005',
        status: 'ACTIVE',
        affectsUpcoming: true
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      const incident = result.getValue();
      expect(incident.affectsUpcoming).to.be.true;
    });

    it('should fail to create incident with invalid identifier format', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: '', // Empty identifier is invalid
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Identifier');
    });

    it('should fail to create incident with empty description', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-006',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: '',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
    });

    it('should fail to create incident with invalid severity', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-007',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'InvalidSeverity',
        description: 'Test description',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Severity');
    });

    it('should fail to create incident with invalid status', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-008',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test description',
        responsibleUserId: 'user-001',
        status: 'INVALID_STATUS'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('status');
    });

    it('should fail to create incident with end time before start time', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-009',
        incidentTypeId,
        startTime: new Date('2026-01-04T12:00:00Z'),
        endTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test description',
        responsibleUserId: 'user-001',
        status: 'RESOLVED'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('End time must be after start time');
    });

    it('should fail to create incident with missing required fields', () => {
      // Arrange
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-010',
        incidentTypeId: null as any,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
    });
  });

  describe('Update Incident Description', () => {
    
    it('should successfully update description with valid value', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-011',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Original description',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.updateDescription('Updated description with more details');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.description.value).to.equal('Updated description with more details');
    });

    it('should fail to update description with empty string', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-012',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Original description',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.updateDescription('');

      // Assert
      expect(result.isFailure).to.be.true;
    });

    it('should fail to update description with empty string', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-013',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Original description',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.updateDescription('');

      // Assert
      expect(result.isFailure).to.be.true;
    });
  });

  describe('Update Incident Severity', () => {
    
    it('should successfully update severity from Minor to Major', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-014',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Minor',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.updateSeverity('Major');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.severity.value).to.equal('Major');
    });

    it('should successfully update severity to Critical', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-015',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Minor',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.updateSeverity('Critical');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.severity.value).to.equal('Critical');
    });

    it('should fail to update severity with invalid value', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-016',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Minor',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.updateSeverity('InvalidLevel');

      // Assert
      expect(result.isFailure).to.be.true;
    });
  });

  describe('Resolve Incident', () => {
    
    it('should successfully resolve incident and calculate duration', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const startTime = new Date('2026-01-04T10:00:00Z');
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-017',
        incidentTypeId,
        startTime,
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();
      const endTime = new Date('2026-01-04T11:30:00Z');

      // Act
      const result = incident.resolve(endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.isResolved).to.be.true;
      expect(incident.endTime).to.exist;
      expect(incident.duration).to.equal(90); // 1.5 hours = 90 minutes
    });

    it('should fail to resolve with end time before start time', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const startTime = new Date('2026-01-04T10:00:00Z');
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-018',
        incidentTypeId,
        startTime,
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();
      const endTime = new Date('2026-01-04T09:00:00Z');

      // Act
      const result = incident.resolve(endTime);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('End time must be after start time');
    });

    it('should fail to resolve with end time equal to start time', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const startTime = new Date('2026-01-04T10:00:00Z');
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-019',
        incidentTypeId,
        startTime,
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();
      const endTime = new Date('2026-01-04T10:00:00Z');

      // Act
      const result = incident.resolve(endTime);

      // Assert
      expect(result.isFailure).to.be.true;
    });

    it('should correctly calculate duration for long-running incident', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const startTime = new Date('2026-01-04T08:00:00Z');
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-020',
        incidentTypeId,
        startTime,
        severity: 'Critical',
        description: 'Long incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();
      const endTime = new Date('2026-01-04T20:00:00Z');

      // Act
      const result = incident.resolve(endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.duration).to.equal(720); // 12 hours = 720 minutes
    });
  });

  describe('Reopen Incident', () => {
    
    it('should successfully reopen resolved incident', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-021',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        endTime: new Date('2026-01-04T12:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'RESOLVED'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.reopen();

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.isActive).to.be.true;
      expect(incident.isResolved).to.be.false;
      expect(incident.endTime).to.be.undefined;
      expect(incident.duration).to.be.undefined;
    });

    it('should fail to reopen active incident', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-022',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.reopen();

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Can only reopen resolved incidents');
    });
  });

  describe('Manage Affected VVEs', () => {
    
    it('should successfully add affected VVE', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-023',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.addAffectedVVE('VVE-2026-001');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.affectedVVEs).to.have.lengthOf(1);
      expect(incident.affectedVVEs).to.include('VVE-2026-001');
    });

    it('should successfully add multiple affected VVEs', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-024',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      incident.addAffectedVVE('VVE-2026-001');
      incident.addAffectedVVE('VVE-2026-002');
      incident.addAffectedVVE('VVE-2026-003');

      // Assert
      expect(incident.affectedVVEs).to.have.lengthOf(3);
    });

    it('should fail to add duplicate VVE', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-025',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectedVVEs: ['VVE-2026-001']
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.addAffectedVVE('VVE-2026-001');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('already in affected list');
    });

    it('should successfully remove affected VVE', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-026',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectedVVEs: ['VVE-2026-001', 'VVE-2026-002']
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.removeAffectedVVE('VVE-2026-001');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.affectedVVEs).to.have.lengthOf(1);
      expect(incident.affectedVVEs).to.not.include('VVE-2026-001');
      expect(incident.affectedVVEs).to.include('VVE-2026-002');
    });

    it('should fail to remove non-existent VVE', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-027',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectedVVEs: ['VVE-2026-001']
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.removeAffectedVVE('VVE-2026-999');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not in affected list');
    });

    it('should fail to remove VVE when no VVEs are affected', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-028',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      const result = incident.removeAffectedVVE('VVE-2026-001');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not in affected list');
    });
  });

  describe('Manage Scope Flags', () => {
    
    it('should set affects all ongoing flag to true', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-029',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Critical',
        description: 'Port-wide incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      incident.setAffectsAllOngoing(true);

      // Assert
      expect(incident.affectsAllOngoing).to.be.true;
    });

    it('should set affects all ongoing flag to false', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-030',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectsAllOngoing: true
      };
      const incident = Incident.create(dto).getValue();

      // Act
      incident.setAffectsAllOngoing(false);

      // Assert
      expect(incident.affectsAllOngoing).to.be.false;
    });

    it('should set affects upcoming flag to true', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-031',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Future-affecting incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      // Act
      incident.setAffectsUpcoming(true);

      // Assert
      expect(incident.affectsUpcoming).to.be.true;
    });

    it('should set affected VVEs list', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-032',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();
      const vves = ['VVE-2026-001', 'VVE-2026-002', 'VVE-2026-003'];

      // Act
      incident.setAffectedVVEs(vves);

      // Assert
      expect(incident.affectedVVEs).to.have.lengthOf(3);
      expect(incident.affectedVVEs).to.deep.equal(vves);
    });

    it('should replace existing affected VVEs when setting new list', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-033',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectedVVEs: ['VVE-2026-001']
      };
      const incident = Incident.create(dto).getValue();
      const newVves = ['VVE-2026-002', 'VVE-2026-003'];

      // Act
      incident.setAffectedVVEs(newVves);

      // Assert
      expect(incident.affectedVVEs).to.have.lengthOf(2);
      expect(incident.affectedVVEs).to.deep.equal(newVves);
      expect(incident.affectedVVEs).to.not.include('VVE-2026-001');
    });
  });

  describe('Domain Properties and Getters', () => {
    
    it('should have correct incident ID', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-034',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const incident = Incident.create(dto).getValue();

      // Assert
      expect(incident.id).to.exist;
      expect(incident.incidentId).to.exist;
    });

    it('should return correct incident type ID', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-035',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const incident = Incident.create(dto).getValue();

      // Assert
      expect(incident.incidentTypeId).to.exist;
      expect(incident.incidentTypeId.id.toString()).to.equal(incidentTypeId);
    });

    it('should return correct start time', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const startTime = new Date('2026-01-04T10:00:00Z');
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-036',
        incidentTypeId,
        startTime,
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const incident = Incident.create(dto).getValue();

      // Assert
      expect(incident.startTime.getTime()).to.equal(startTime.getTime());
    });

    it('should return undefined for end time when incident is active', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-037',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const incident = Incident.create(dto).getValue();

      // Assert
      expect(incident.endTime).to.be.undefined;
      expect(incident.duration).to.be.undefined;
    });
  });

  describe('Edge Cases and Boundary Conditions', () => {
    
    it('should handle incident with very long description', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const longDescription = 'A'.repeat(500); // Long but valid description
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-038',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: longDescription,
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().description.value).to.have.lengthOf(500);
    });

    it('should handle incident with empty affected VVEs array', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-039',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectedVVEs: []
      };

      // Act
      const result = Incident.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().affectedVVEs).to.be.an('array').that.is.empty;
    });

    it('should calculate correct duration for incident spanning multiple days', () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const startTime = new Date('2026-01-04T23:00:00Z');
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-040',
        incidentTypeId,
        startTime,
        severity: 'Critical',
        description: 'Multi-day incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();
      const endTime = new Date('2026-01-06T02:00:00Z'); // ~27 hours later

      // Act
      const result = incident.resolve(endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(incident.duration).to.equal(1620); // 27 hours = 1620 minutes
    });
  });
});

