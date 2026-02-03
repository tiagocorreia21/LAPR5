/**
 * Testes funcionais de caixa opaca com SUT = agregado e 2 ou + camadas
 * 
 * Integration tests for Incident with Service + Repository layers
 * Testing the aggregate with multiple layers (Service + Repository + Domain)
 */

import 'reflect-metadata';
import { expect } from 'chai';
import sinon from 'sinon';
import IncidentService from '../../src/services/Services/incidentService';
import IIncidentRepo from '../../src/services/IRepos/IIncidentRepo';
import IIncidentTypeRepo from '../../src/services/IRepos/IIncidentTypeRepo';
import IVesselVisitExecutionRepo from '../../src/services/IRepos/IVesselVisitExecutionRepo';
import { Incident } from '../../src/domain/incidents/incident';
import { IncidentType } from '../../src/domain/incidents/incidentType';
import { VesselVisitExecution } from '../../src/domain/vessel-visit-execution/vesselVisitExecution';
import IIncidentDTO from '../../src/dto/IIncidentDTO';
import IIncidentTypeDTO from '../../src/dto/IIncidentTypeDTO';
import { UniqueEntityID } from '../../src/core/domain/UniqueEntityID';
import { ExecutionStatus } from '../../src/domain/vessel-visit-execution/executionStatus';
import { Identifier } from '../../src/domain/shared/identifier';

describe('Incident - Aggregate Tests (SUT = Aggregate + 2+ Layers)', () => {

  let incidentService: IncidentService;
  let mockIncidentRepo: sinon.SinonStubbedInstance<IIncidentRepo>;
  let mockIncidentTypeRepo: sinon.SinonStubbedInstance<IIncidentTypeRepo>;
  let mockVVERepo: sinon.SinonStubbedInstance<IVesselVisitExecutionRepo>;

  beforeEach(() => {
    // Create stubbed repositories
    mockIncidentRepo = {
      save: sinon.stub(),
      findByDomainId: sinon.stub(),
      findByIdentifier: sinon.stub(),
      findAll: sinon.stub(),
      findActive: sinon.stub(),
      findResolved: sinon.stub(),
      findByIncidentType: sinon.stub(),
      findBySeverity: sinon.stub(),
      findByDateRange: sinon.stub(),
      findByVVE: sinon.stub(),
      findAffectingOngoing: sinon.stub(),
      findAffectingUpcoming: sinon.stub(),
      exists: sinon.stub(),
      delete: sinon.stub(),
      getNextIdentifier: sinon.stub()
    } as any;

    mockIncidentTypeRepo = {
      save: sinon.stub(),
      findByCode: sinon.stub(),
      findByDomainId: sinon.stub(),
      findAll: sinon.stub(),
      findByParentTypeId: sinon.stub(),
      findRootTypes: sinon.stub(),
      exists: sinon.stub(),
      delete: sinon.stub()
    } as any;

    mockVVERepo = {
      save: sinon.stub(),
      findByIdentifier: sinon.stub(),
      findByVesselVisitNotificationId: sinon.stub(),
      findAll: sinon.stub().resolves([]), // Return empty array by default
      findByStatus: sinon.stub(),
      findByDateRange: sinon.stub(),
      exists: sinon.stub(),
      delete: sinon.stub(),
      getNextIdentifier: sinon.stub()
    } as any;

    // Create service with mocked repos
    incidentService = new IncidentService(
      mockIncidentRepo as any,
      mockIncidentTypeRepo as any,
      mockVVERepo as any
    );
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('Create Incident - Service + Repository + Domain', () => {

    it('should successfully create incident through service and repository layers', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC001',
        name: 'Equipment Failure',
        description: 'Equipment failures',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-001',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Crane malfunction in loading area',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      mockIncidentRepo.findByIdentifier.resolves(null);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (incident) => incident);

      // Act
      const result = await incidentService.createIncident(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.findByIdentifier.calledWith('INC-2026-001')).to.be.true;
      expect(mockIncidentTypeRepo.findByDomainId.called).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.true;
      
      const savedIncident = result.getValue();
      expect(savedIncident.identifier).to.equal('INC-2026-001');
      expect(savedIncident.severity).to.equal('Major');
      expect(savedIncident.description).to.equal('Crane malfunction in loading area');
    });

    it('should fail when incident identifier already exists', async () => {
      // Arrange
      const incidentTypeId = new UniqueEntityID().toString();
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-002',
        incidentTypeId,
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Duplicate test',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      const existingIncident = Incident.create(dto).getValue();
      mockIncidentRepo.findByIdentifier.resolves(existingIncident);

      // Act
      const result = await incidentService.createIncident(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('already exists');
      expect(mockIncidentRepo.save.called).to.be.false;
    });

    it('should fail when incident type does not exist', async () => {
      // Arrange
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-003',
        incidentTypeId: 'non-existent-id',
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      mockIncidentRepo.findByIdentifier.resolves(null);
      mockIncidentTypeRepo.findByDomainId.resolves(null);

      // Act
      const result = await incidentService.createIncident(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Incident type not found');
      expect(mockIncidentRepo.save.called).to.be.false;
    });

    it('should fail when domain validation fails', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC002',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-003',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: '', // Empty description will fail domain validation
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      mockIncidentRepo.findByIdentifier.resolves(null);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);

      // Act
      const result = await incidentService.createIncident(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.false;
    });

    it('should auto-generate identifier when not provided', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC003',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: '', // Empty identifier
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      mockIncidentRepo.getNextIdentifier.resolves('INC-2026-100');
      mockIncidentRepo.findByIdentifier.resolves(null);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (incident) => incident);

      // Act
      const result = await incidentService.createIncident(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.getNextIdentifier.called).to.be.true;
      const savedIncident = result.getValue();
      expect(savedIncident.identifier).to.equal('INC-2026-100');
    });

    it('should populate affected VVEs when affectsAllOngoing is true', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC004',
        name: 'Port-wide Issue',
        description: 'Affects all operations',
        severity: 'Critical'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-004',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Critical',
        description: 'Port-wide system failure',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectsAllOngoing: true
      };

      // Mock ongoing VVEs - using the correct ExecutionStatus constant
      const mockVVEs = [
        { 
          identifier: { value: 'VVE-2026-001' }, 
          status: ExecutionStatus.IN_PROGRESS 
        },
        { 
          identifier: { value: 'VVE-2026-002' }, 
          status: ExecutionStatus.IN_PROGRESS 
        }
      ] as any[];

      mockIncidentRepo.findByIdentifier.resolves(null);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockVVERepo.findAll.resolves(mockVVEs);
      mockIncidentRepo.save.callsFake(async (incident) => incident);

      // Act
      const result = await incidentService.createIncident(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      const savedIncident = result.getValue();
      expect(savedIncident.affectedVVEs).to.include('VVE-2026-001');
      expect(savedIncident.affectedVVEs).to.include('VVE-2026-002');
    });
  });

  describe('Update Incident - Service + Repository + Domain', () => {

    it('should successfully update incident description', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC005',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const originalDto: IIncidentDTO = {
        identifier: 'INC-2026-005',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Original description',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(originalDto).getValue();

      const updateDto: IIncidentDTO = {
        ...originalDto,
        description: 'Updated description with more details'
      };

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (inc) => inc);

      // Act
      const result = await incidentService.updateIncident(updateDto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.true;
      const updated = result.getValue();
      expect(updated.description).to.equal('Updated description with more details');
    });

    it('should successfully update incident severity', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC006',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const originalDto: IIncidentDTO = {
        identifier: 'INC-2026-006',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Minor',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(originalDto).getValue();

      const updateDto: IIncidentDTO = {
        ...originalDto,
        severity: 'Critical'
      };

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (inc) => inc);

      // Act
      const result = await incidentService.updateIncident(updateDto);

      // Assert
      expect(result.isSuccess).to.be.true;
      const updated = result.getValue();
      expect(updated.severity).to.equal('Critical');
    });

    it('should fail to update non-existent incident', async () => {
      // Arrange
      const dto: IIncidentDTO = {
        identifier: 'INC-2026-999',
        incidentTypeId: new UniqueEntityID().toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Non-existent',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };

      mockIncidentRepo.findByIdentifier.resolves(null);

      // Act
      const result = await incidentService.updateIncident(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not found');
      expect(mockIncidentRepo.save.called).to.be.false;
    });
  });

  describe('Resolve Incident - Service + Repository + Domain', () => {

    it('should successfully resolve active incident', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC007',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-007',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      const endTime = '2026-01-04T12:00:00Z';

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (inc) => inc);

      // Act
      const result = await incidentService.resolveIncident('INC-2026-007', endTime);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.true;
      const resolved = result.getValue();
      expect(resolved.status).to.equal('RESOLVED');
      expect(resolved.endTime).to.exist;
      expect(resolved.duration).to.equal(120); // 2 hours
    });

    it('should fail to resolve non-existent incident', async () => {
      // Arrange
      mockIncidentRepo.findByIdentifier.resolves(null);

      // Act
      const result = await incidentService.resolveIncident('INC-2026-999', '2026-01-04T12:00:00Z');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not found');
    });

    it('should fail to resolve with invalid end time', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC008',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-008',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);

      // Act - try to resolve with end time before start time
      const result = await incidentService.resolveIncident('INC-2026-008', '2026-01-04T09:00:00Z');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.false;
    });
  });

  describe('Reopen Incident - Service + Repository + Domain', () => {

    it('should successfully reopen resolved incident', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC009',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-009',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        endTime: new Date('2026-01-04T12:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'RESOLVED'
      };
      const incident = Incident.create(dto).getValue();

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (inc) => inc);

      // Act
      const result = await incidentService.reopenIncident('INC-2026-009');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.true;
      const reopened = result.getValue();
      expect(reopened.status).to.equal('ACTIVE');
      expect(reopened.endTime).to.be.undefined;
      expect(reopened.duration).to.be.undefined;
    });

    it('should fail to reopen active incident', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC010',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-010',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);

      // Act
      const result = await incidentService.reopenIncident('INC-2026-010');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.false;
    });
  });

  describe('Manage Affected VVEs - Service + Repository + Domain', () => {

    it('should successfully add affected VVE', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC011',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-011',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(dto).getValue();

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (inc) => inc);

      // Act
      const result = await incidentService.addAffectedVVE('INC-2026-011', 'VVE-2026-001');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.true;
      const updated = result.getValue();
      expect(updated.affectedVVEs).to.include('VVE-2026-001');
    });

    it('should successfully remove affected VVE', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC012',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const dto: IIncidentDTO = {
        identifier: 'INC-2026-012',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectedVVEs: ['VVE-2026-001', 'VVE-2026-002']
      };
      const incident = Incident.create(dto).getValue();

      mockIncidentRepo.findByIdentifier.resolves(incident);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);
      mockIncidentRepo.save.callsFake(async (inc) => inc);

      // Act
      const result = await incidentService.removeAffectedVVE('INC-2026-012', 'VVE-2026-001');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.save.called).to.be.true;
      const updated = result.getValue();
      expect(updated.affectedVVEs).to.not.include('VVE-2026-001');
      expect(updated.affectedVVEs).to.include('VVE-2026-002');
    });
  });

  describe('Query Incidents - Service + Repository', () => {

    it('should retrieve all active incidents', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC013',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const incident1Dto: IIncidentDTO = {
        identifier: 'INC-2026-013',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Active incident 1',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident1 = Incident.create(incident1Dto).getValue();

      const incident2Dto: IIncidentDTO = {
        identifier: 'INC-2026-014',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T11:00:00Z'),
        severity: 'Critical',
        description: 'Active incident 2',
        responsibleUserId: 'user-002',
        status: 'ACTIVE'
      };
      const incident2 = Incident.create(incident2Dto).getValue();

      mockIncidentRepo.findActive.resolves([incident1, incident2]);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);

      // Act
      const result = await incidentService.getActiveIncidents();

      // Assert
      expect(result.isSuccess).to.be.true;
      const incidents = result.getValue();
      expect(incidents).to.have.lengthOf(2);
      expect(incidents[0].status).to.equal('ACTIVE');
      expect(incidents[1].status).to.equal('ACTIVE');
    });

    it('should retrieve incidents by severity', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC014',
        name: 'Test Type',
        description: 'Test',
        severity: 'Critical'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const incidentDto: IIncidentDTO = {
        identifier: 'INC-2026-015',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Critical',
        description: 'Critical incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(incidentDto).getValue();

      mockIncidentRepo.findBySeverity.resolves([incident]);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);

      // Act
      const result = await incidentService.getIncidentsBySeverity('Critical');

      // Assert
      expect(result.isSuccess).to.be.true;
      const incidents = result.getValue();
      expect(incidents).to.have.lengthOf(1);
      expect(incidents[0].severity).to.equal('Critical');
    });

    it('should retrieve incidents by date range', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC015',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const incidentDto: IIncidentDTO = {
        identifier: 'INC-2026-016',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE'
      };
      const incident = Incident.create(incidentDto).getValue();

      mockIncidentRepo.findByDateRange.resolves([incident]);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);

      // Act
      const result = await incidentService.getIncidentsByDateRange(
        '2026-01-04T00:00:00Z',
        '2026-01-04T23:59:59Z'
      );

      // Assert
      expect(result.isSuccess).to.be.true;
      const incidents = result.getValue();
      expect(incidents).to.have.lengthOf(1);
      expect(mockIncidentRepo.findByDateRange.called).to.be.true;
    });

    it('should retrieve incidents affecting specific VVE', async () => {
      // Arrange
      const incidentTypeDto: IIncidentTypeDTO = {
        code: 'T-INC016',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(incidentTypeDto).getValue();

      const incidentDto: IIncidentDTO = {
        identifier: 'INC-2026-017',
        incidentTypeId: incidentType.id.toString(),
        startTime: new Date('2026-01-04T10:00:00Z'),
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001',
        status: 'ACTIVE',
        affectedVVEs: ['VVE-2026-001']
      };
      const incident = Incident.create(incidentDto).getValue();

      mockIncidentRepo.findByVVE.resolves([incident]);
      mockIncidentTypeRepo.findByDomainId.resolves(incidentType);

      // Act
      const result = await incidentService.getIncidentsByVVE('VVE-2026-001');

      // Assert
      expect(result.isSuccess).to.be.true;
      const incidents = result.getValue();
      expect(incidents).to.have.lengthOf(1);
      expect(incidents[0].affectedVVEs).to.include('VVE-2026-001');
    });
  });

  describe('Delete Incident - Service + Repository', () => {

    it('should successfully delete incident', async () => {
      // Arrange
      mockIncidentRepo.delete.resolves(true);

      // Act
      const result = await incidentService.deleteIncident('INC-2026-018');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockIncidentRepo.delete.calledWith('INC-2026-018')).to.be.true;
    });

    it('should fail to delete non-existent incident', async () => {
      // Arrange
      mockIncidentRepo.delete.resolves(false);

      // Act
      const result = await incidentService.deleteIncident('INC-2026-999');

      // Assert
      expect(result.isFailure).to.be.true;
    });
  });
});

