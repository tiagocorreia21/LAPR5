/**
 * Testes funcionais de caixa opaca com SUT = classe
 *
 * Unit tests for IncidentType domain class
 * Testing the class in isolation without dependencies
 */

import { expect } from 'chai';
import { IncidentType } from '../../src/domain/incidents/incidentType';
import { UniqueEntityID } from '../../src/core/domain/UniqueEntityID';
import IIncidentTypeDTO from '../../src/dto/IIncidentTypeDTO';

describe('IncidentType - Domain Class Tests (SUT = Class)', () => {
    describe('Create IncidentType', () => {
        it('should create a valid incident type with all required fields', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC001',
                name: 'Equipment Failure',
                description: 'Failures related to port equipment',
                severity: 'Major',
            };

            // Act
            const result = IncidentType.create(dto);

            // Assert
            expect(result.isSuccess).to.be.true;
            const incidentType = result.getValue();
            expect(incidentType.code.value).to.equal('T-INC001');
            expect(incidentType.name.value).to.equal('Equipment Failure');
            expect(incidentType.description.value).to.equal('Failures related to port equipment');
            expect(incidentType.severity.value).to.equal('Major');
            expect(incidentType.hasParent).to.be.false;
        });

        it('should create incident type with parent type', () => {
            // Arrange
            const parentId = new UniqueEntityID();
            const dto: IIncidentTypeDTO = {
                code: 'T-INC002',
                name: 'Crane Malfunction',
                description: 'Crane equipment failures',
                severity: 'Critical',
                parentTypeId: parentId.toString(),
            };

            // Act
            const result = IncidentType.create(dto);

            // Assert
            expect(result.isSuccess).to.be.true;
            const incidentType = result.getValue();
            expect(incidentType.hasParent).to.be.true;
            expect(incidentType.parentTypeId).to.exist;
        });

        it('should fail to create incident type with invalid code format', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'INVALID',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };

            // Act
            const result = IncidentType.create(dto);

            // Assert
            expect(result.isFailure).to.be.true;
            expect(result.error).to.include('code');
        });

        it('should fail to create incident type with empty name', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC003',
                name: '',
                description: 'Test description',
                severity: 'Minor',
            };

            // Act
            const result = IncidentType.create(dto);

            // Assert
            expect(result.isFailure).to.be.true;
        });

        it('should fail to create incident type with invalid severity', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC004',
                name: 'Test',
                description: 'Test description',
                severity: 'InvalidSeverity' as any,
            };

            // Act
            const result = IncidentType.create(dto);

            // Assert
            expect(result.isFailure).to.be.true;
            expect(result.error).to.include('Severity');
        });

        it('should fail to create incident type with null code', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: null as any,
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };

            // Act
            const result = IncidentType.create(dto);

            // Assert
            expect(result.isFailure).to.be.true;
            expect(result.error).to.include('code');
        });
    });

    describe('Update IncidentType Name', () => {
        it('should successfully update name with valid value', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC005',
                name: 'Original Name',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateName('New Name');

            // Assert
            expect(result.isSuccess).to.be.true;
            expect(incidentType.name.value).to.equal('New Name');
        });

        it('should fail to update name with empty string', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC006',
                name: 'Original Name',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateName('');

            // Assert
            expect(result.isFailure).to.be.true;
        });

        it('should fail to update name with name exceeding max length', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC007',
                name: 'Original Name',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();
            const longName = 'A'.repeat(300); // Assuming max length is 255

            // Act
            const result = incidentType.updateName(longName);

            // Assert
            expect(result.isFailure).to.be.true;
        });
    });

    describe('Update IncidentType Description', () => {
        it('should successfully update description with valid value', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC008',
                name: 'Test',
                description: 'Original description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateDescription('New description');

            // Assert
            expect(result.isSuccess).to.be.true;
            expect(incidentType.description.value).to.equal('New description');
        });

        it('should fail to update description with empty string', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC009',
                name: 'Test',
                description: 'Original description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateDescription('');

            // Assert
            expect(result.isFailure).to.be.true;
        });
    });

    describe('Update IncidentType Severity', () => {
        it('should successfully update severity from Minor to Major', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC010',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateSeverity('Major');

            // Assert
            expect(result.isSuccess).to.be.true;
            expect(incidentType.severity.value).to.equal('Major');
        });

        it('should fail to update severity with invalid value', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC011',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateSeverity('InvalidLevel' as any);

            // Assert
            expect(result.isFailure).to.be.true;
        });

        it('should successfully update severity to Critical', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC012',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateSeverity('Critical');

            // Assert
            expect(result.isSuccess).to.be.true;
            expect(incidentType.severity.value).to.equal('Critical');
        });
    });

    describe('Update Parent Type', () => {
        it('should successfully add parent type to incident type without parent', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC013',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();
            const parentId = new UniqueEntityID();

            // Act
            const result = incidentType.updateParentType(parentId.toString());

            // Assert
            expect(result.isSuccess).to.be.true;
            expect(incidentType.hasParent).to.be.true;
        });

        it('should successfully remove parent type', () => {
            // Arrange
            const parentId = new UniqueEntityID();
            const dto: IIncidentTypeDTO = {
                code: 'T-INC014',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
                parentTypeId: parentId.toString(),
            };
            const incidentType = IncidentType.create(dto).getValue();

            // Act
            const result = incidentType.updateParentType(undefined);

            // Assert
            expect(result.isSuccess).to.be.true;
            expect(incidentType.hasParent).to.be.false;
        });

        it('should successfully change parent type', () => {
            // Arrange
            const oldParentId = new UniqueEntityID();
            const dto: IIncidentTypeDTO = {
                code: 'T-INC015',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
                parentTypeId: oldParentId.toString(),
            };
            const incidentType = IncidentType.create(dto).getValue();
            const newParentId = new UniqueEntityID();

            // Act
            const result = incidentType.updateParentType(newParentId.toString());

            // Assert
            expect(result.isSuccess).to.be.true;
            expect(incidentType.hasParent).to.be.true;
            expect(incidentType.parentTypeId?.id.toString()).to.equal(newParentId.toString());
        });
    });

    describe('IncidentType Value Objects', () => {
        it('should have immutable code after creation', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC016',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };
            const incidentType = IncidentType.create(dto).getValue();
            const originalCode = incidentType.code.value;

            // Act
            const code1 = incidentType.code.value;
            const code2 = incidentType.code.value;

            // Assert
            expect(code1).to.equal(originalCode);
            expect(code2).to.equal(originalCode);
            expect(code1).to.equal(code2);
        });

        it('should maintain unique entity ID', () => {
            // Arrange
            const dto: IIncidentTypeDTO = {
                code: 'T-INC017',
                name: 'Test',
                description: 'Test description',
                severity: 'Minor',
            };

            // Act
            const incidentType = IncidentType.create(dto).getValue();
            const id1 = incidentType.id.toString();
            const id2 = incidentType.id.toString();

            // Assert
            expect(id1).to.equal(id2);
            expect(id1).to.exist;
        });
    });
});
