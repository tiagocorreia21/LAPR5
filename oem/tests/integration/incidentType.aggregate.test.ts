/**
 * Testes funcionais de caixa opaca com SUT = agregado e 2 ou + camadas
 * 
 * Integration tests for IncidentType with Service + Repository layers
 * Testing the aggregate with multiple layers (Service + Repository + Domain)
 */

import 'reflect-metadata';
import { expect } from 'chai';
import sinon from 'sinon';
import IncidentTypeService from '../../src/services/Services/incidentTypeService';
import IIncidentTypeRepo from '../../src/services/IRepos/IIncidentTypeRepo';
import { IncidentType } from '../../src/domain/incidents/incidentType';
import IIncidentTypeDTO from '../../src/dto/IIncidentTypeDTO';

describe('IncidentType - Aggregate Tests (SUT = Aggregate + 2+ Layers)', () => {

  let incidentTypeService: IncidentTypeService;
  let mockRepo: sinon.SinonStubbedInstance<IIncidentTypeRepo>;

  beforeEach(() => {
    // Create stubbed repository
    mockRepo = {
      save: sinon.stub(),
      findByCode: sinon.stub(),
      findByDomainId: sinon.stub(),
      findAll: sinon.stub(),
      findByParentTypeId: sinon.stub(),
      findRootTypes: sinon.stub(),
      exists: sinon.stub(),
      delete: sinon.stub()
    } as any;

    // Create service with mocked repo
    incidentTypeService = new IncidentTypeService(mockRepo as any);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('Create IncidentType - Service + Repository + Domain', () => {

    it('should successfully create incident type through service and repository layers', async () => {
      // Arrange
      const dto: IIncidentTypeDTO = {
        code: 'T-INC001',
        name: 'Equipment Failure',
        description: 'Failures related to port equipment',
        severity: 'Major'
      };

      mockRepo.findByCode.resolves(null);
      mockRepo.save.callsFake(async (incidentType) => incidentType);

      // Act
      const result = await incidentTypeService.createIncidentType(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockRepo.findByCode.calledWith('T-INC001')).to.be.true;
      expect(mockRepo.save.called).to.be.true;
      
      const savedIncidentType = result.getValue();
      expect(savedIncidentType.code).to.equal('T-INC001');
      expect(savedIncidentType.name).to.equal('Equipment Failure');
      expect(savedIncidentType.severity).to.equal('Major');
    });

    it('should fail when incident type code already exists', async () => {
      // Arrange
      const dto: IIncidentTypeDTO = {
        code: 'T-INC002',
        name: 'Duplicate',
        description: 'Test',
        severity: 'Minor'
      };

      const existingIncidentType = IncidentType.create(dto).getValue();
      mockRepo.findByCode.resolves(existingIncidentType);

      // Act
      const result = await incidentTypeService.createIncidentType(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('already exists');
      expect(mockRepo.save.called).to.be.false;
    });

    it('should create incident type with valid parent type', async () => {
      // Arrange
      const parentDto: IIncidentTypeDTO = {
        code: 'T-INC003',
        name: 'Parent Type',
        description: 'Parent description',
        severity: 'Major'
      };
      const parentIncidentType = IncidentType.create(parentDto).getValue();

      const childDto: IIncidentTypeDTO = {
        code: 'T-INC004',
        name: 'Child Type',
        description: 'Child description',
        severity: 'Minor',
        parentTypeId: parentIncidentType.id.toString()
      };

      mockRepo.findByCode.resolves(null);
      mockRepo.findByDomainId.resolves(parentIncidentType);
      mockRepo.save.callsFake(async (incidentType) => incidentType);

      // Act
      const result = await incidentTypeService.createIncidentType(childDto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockRepo.findByDomainId.calledWith(parentIncidentType.id.toString())).to.be.true;
      
      const savedIncidentType = result.getValue();
      expect(savedIncidentType.parentTypeId).to.equal(parentIncidentType.id.toString());
    });

    it('should fail when parent type does not exist', async () => {
      // Arrange
      const dto: IIncidentTypeDTO = {
        code: 'T-INC005',
        name: 'Child Type',
        description: 'Child description',
        severity: 'Minor',
        parentTypeId: 'non-existent-id'
      };

      mockRepo.findByCode.resolves(null);
      mockRepo.findByDomainId.resolves(null);

      // Act
      const result = await incidentTypeService.createIncidentType(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Parent incident type not found');
      expect(mockRepo.save.called).to.be.false;
    });

    it('should fail when domain validation fails', async () => {
      // Arrange
      const dto: IIncidentTypeDTO = {
        code: 'INVALID',
        name: 'Test',
        description: 'Test',
        severity: 'Minor'
      };

      mockRepo.findByCode.resolves(null);

      // Act
      const result = await incidentTypeService.createIncidentType(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(mockRepo.save.called).to.be.false;
    });
  });

  describe('Update IncidentType - Service + Repository + Domain', () => {

    it('should successfully update incident type', async () => {
      // Arrange
      const originalDto: IIncidentTypeDTO = {
        code: 'T-INC006',
        name: 'Original Name',
        description: 'Original description',
        severity: 'Minor'
      };
      const existingIncidentType = IncidentType.create(originalDto).getValue();

      const updateDto: IIncidentTypeDTO = {
        code: 'T-INC006',
        name: 'Updated Name',
        description: 'Updated description',
        severity: 'Major'
      };

      mockRepo.findByCode.resolves(existingIncidentType);
      mockRepo.save.callsFake(async (incidentType) => incidentType);

      // Act
      const result = await incidentTypeService.updateIncidentType(updateDto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockRepo.findByCode.calledWith('T-INC006')).to.be.true;
      expect(mockRepo.save.called).to.be.true;
      
      const updatedIncidentType = result.getValue();
      expect(updatedIncidentType.name).to.equal('Updated Name');
      expect(updatedIncidentType.description).to.equal('Updated description');
      expect(updatedIncidentType.severity).to.equal('Major');
    });

    it('should fail to update non-existent incident type', async () => {
      // Arrange
      const dto: IIncidentTypeDTO = {
        code: 'T-INC007',
        name: 'Non-existent',
        description: 'Test',
        severity: 'Minor'
      };

      mockRepo.findByCode.resolves(null);

      // Act
      const result = await incidentTypeService.updateIncidentType(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not found');
      expect(mockRepo.save.called).to.be.false;
    });

    it('should prevent circular reference when updating parent', async () => {
      // Arrange
      const parentDto: IIncidentTypeDTO = {
        code: 'T-INC008',
        name: 'Parent',
        description: 'Parent',
        severity: 'Major'
      };
      const parentType = IncidentType.create(parentDto).getValue();

      const updateDto: IIncidentTypeDTO = {
        code: 'T-INC008',
        name: 'Parent',
        description: 'Parent',
        severity: 'Major',
        parentTypeId: parentType.id.toString()
      };

      mockRepo.findByCode.resolves(parentType);
      mockRepo.findByDomainId.resolves(parentType);

      // Act
      const result = await incidentTypeService.updateIncidentType(updateDto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('cannot be its own parent');
      expect(mockRepo.save.called).to.be.false;
    });

    it('should prevent setting descendant as parent', async () => {
      // Arrange
      const parentDto: IIncidentTypeDTO = {
        code: 'T-INC009',
        name: 'Parent',
        description: 'Parent',
        severity: 'Major'
      };
      const parentType = IncidentType.create(parentDto).getValue();

      const childDto: IIncidentTypeDTO = {
        code: 'T-INC010',
        name: 'Child',
        description: 'Child',
        severity: 'Minor',
        parentTypeId: parentType.id.toString()
      };
      const childType = IncidentType.create(childDto).getValue();

      const updateDto: IIncidentTypeDTO = {
        code: 'T-INC009',
        name: 'Parent',
        description: 'Parent',
        severity: 'Major',
        parentTypeId: childType.id.toString()
      };

      mockRepo.findByCode.resolves(parentType);
      mockRepo.findByDomainId.resolves(childType);
      mockRepo.findByParentTypeId.resolves([childType]);

      // Act
      const result = await incidentTypeService.updateIncidentType(updateDto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('circular reference');
      expect(mockRepo.save.called).to.be.false;
    });
  });

  describe('Get IncidentType - Service + Repository + Domain', () => {

    it('should successfully retrieve incident type by code', async () => {
      // Arrange
      const dto: IIncidentTypeDTO = {
        code: 'T-INC011',
        name: 'Test Type',
        description: 'Test description',
        severity: 'Major'
      };
      const incidentType = IncidentType.create(dto).getValue();

      mockRepo.findByCode.resolves(incidentType);

      // Act
      const result = await incidentTypeService.getIncidentType('T-INC011');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockRepo.findByCode.calledWith('T-INC011')).to.be.true;
      
      const retrievedType = result.getValue();
      expect(retrievedType.code).to.equal('T-INC011');
      expect(retrievedType.name).to.equal('Test Type');
    });

    it('should fail to retrieve non-existent incident type', async () => {
      // Arrange
      mockRepo.findByCode.resolves(null);

      // Act
      const result = await incidentTypeService.getIncidentType('T-INC999');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not found');
    });

    it('should retrieve incident type with parent name populated', async () => {
      // Arrange
      const parentDto: IIncidentTypeDTO = {
        code: 'T-INC012',
        name: 'Parent Type',
        description: 'Parent',
        severity: 'Major'
      };
      const parentType = IncidentType.create(parentDto).getValue();

      const childDto: IIncidentTypeDTO = {
        code: 'T-INC013',
        name: 'Child Type',
        description: 'Child',
        severity: 'Minor',
        parentTypeId: parentType.id.toString()
      };
      const childType = IncidentType.create(childDto).getValue();

      mockRepo.findByCode.resolves(childType);
      mockRepo.findByDomainId.resolves(parentType);

      // Act
      const result = await incidentTypeService.getIncidentType('T-INC013');

      // Assert
      expect(result.isSuccess).to.be.true;
      const retrievedType = result.getValue();
      expect(retrievedType.parentTypeName).to.equal('Parent Type');
      expect(mockRepo.findByDomainId.calledWith(parentType.id.toString())).to.be.true;
    });
  });

  describe('GetAll IncidentTypes - Service + Repository', () => {

    it('should retrieve all incident types', async () => {
      // Arrange
      const type1 = IncidentType.create({
        code: 'T-INC014',
        name: 'Type 1',
        description: 'Description 1',
        severity: 'Minor'
      }).getValue();

      const type2 = IncidentType.create({
        code: 'T-INC015',
        name: 'Type 2',
        description: 'Description 2',
        severity: 'Major'
      }).getValue();

      mockRepo.findAll.resolves([type1, type2]);

      // Act
      const result = await incidentTypeService.getAllIncidentTypes();

      // Assert
      expect(result.isSuccess).to.be.true;
      const types = result.getValue();
      expect(types).to.have.lengthOf(2);
      expect(types[0].code).to.equal('T-INC014');
      expect(types[1].code).to.equal('T-INC015');
    });

    it('should return empty array when no incident types exist', async () => {
      // Arrange
      mockRepo.findAll.resolves([]);

      // Act
      const result = await incidentTypeService.getAllIncidentTypes();

      // Assert
      expect(result.isSuccess).to.be.true;
      const types = result.getValue();
      expect(types).to.have.lengthOf(0);
    });
  });

  describe('Delete IncidentType - Service + Repository + Domain', () => {

    it('should successfully delete incident type without children', async () => {
      // Arrange
      const dto: IIncidentTypeDTO = {
        code: 'T-INC016',
        name: 'To Delete',
        description: 'Will be deleted',
        severity: 'Minor'
      };
      const incidentType = IncidentType.create(dto).getValue();

      mockRepo.findByCode.resolves(incidentType);
      mockRepo.findByParentTypeId.resolves([]);
      mockRepo.delete.resolves(true);

      // Act
      const result = await incidentTypeService.deleteIncidentType('T-INC016');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockRepo.delete.calledWith('T-INC016')).to.be.true;
    });

    it('should fail to delete incident type with children', async () => {
      // Arrange
      const parentDto: IIncidentTypeDTO = {
        code: 'T-INC017',
        name: 'Parent with Children',
        description: 'Has children',
        severity: 'Major'
      };
      const parentType = IncidentType.create(parentDto).getValue();

      const childDto: IIncidentTypeDTO = {
        code: 'T-INC018',
        name: 'Child',
        description: 'Child',
        severity: 'Minor',
        parentTypeId: parentType.id.toString()
      };
      const childType = IncidentType.create(childDto).getValue();

      mockRepo.findByCode.resolves(parentType);
      mockRepo.findByParentTypeId.resolves([childType]);

      // Act
      const result = await incidentTypeService.deleteIncidentType('T-INC017');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('child types');
      expect(mockRepo.delete.called).to.be.false;
    });

    it('should fail to delete non-existent incident type', async () => {
      // Arrange
      mockRepo.findByCode.resolves(null);

      // Act
      const result = await incidentTypeService.deleteIncidentType('T-INC999');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not found');
      expect(mockRepo.delete.called).to.be.false;
    });
  });
});

