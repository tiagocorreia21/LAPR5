import { Service, Inject } from 'typedi';
import config from '../../../config';
import IIncidentTypeDTO from '../../dto/IIncidentTypeDTO';
import { IncidentType } from '../../domain/incidents/incidentType';
import IIncidentTypeRepo from '../IRepos/IIncidentTypeRepo';
import IIncidentTypeService from '../IServices/IIncidentTypeService';
import { Result } from '../../core/logic/Result';
import { IncidentTypeMap } from '../../mappers/IncidentTypeMap';

@Service()
export default class IncidentTypeService implements IIncidentTypeService {
  constructor(
    @Inject(config.repos.incidentType.name) private incidentTypeRepo: IIncidentTypeRepo
  ) {}

  public async getIncidentType(code: string): Promise<Result<IIncidentTypeDTO>> {
    try {
      const incidentType = await this.incidentTypeRepo.findByCode(code);

      if (incidentType === null) {
        return Result.fail<IIncidentTypeDTO>('Incident type not found');
      }

      const incidentTypeDTO = IncidentTypeMap.toDTO(incidentType);

      // If has parent, fetch parent name
      if (incidentTypeDTO.parentTypeId) {
        const parentType = await this.incidentTypeRepo.findByDomainId(incidentTypeDTO.parentTypeId);
        if (parentType) {
          incidentTypeDTO.parentTypeName = parentType.name.value;
        }
      }

      return Result.ok<IIncidentTypeDTO>(incidentTypeDTO);
    } catch (e) {
      throw e;
    }
  }

  public async createIncidentType(incidentTypeDTO: IIncidentTypeDTO): Promise<Result<IIncidentTypeDTO>> {
    try {
      // Auto-generate code if not provided
      if (!incidentTypeDTO.code || incidentTypeDTO.code.trim() === '') {
        incidentTypeDTO.code = await this.incidentTypeRepo.getNextCode();
      }

      // Check if code already exists
      const existingIncidentType = await this.incidentTypeRepo.findByCode(incidentTypeDTO.code);
      if (existingIncidentType !== null) {
        return Result.fail<IIncidentTypeDTO>('Incident type code already exists');
      }

      // Validate parent type exists if provided
      if (incidentTypeDTO.parentTypeId) {
        const parentType = await this.incidentTypeRepo.findByDomainId(incidentTypeDTO.parentTypeId);
        if (parentType === null) {
          return Result.fail<IIncidentTypeDTO>('Parent incident type not found');
        }
      }

      const incidentTypeOrError = await IncidentType.create(incidentTypeDTO);

      if (incidentTypeOrError.isFailure) {
        return Result.fail<IIncidentTypeDTO>(incidentTypeOrError.errorValue());
      }

      const incidentTypeResult = incidentTypeOrError.getValue();

      const savedIncidentType = await this.incidentTypeRepo.save(incidentTypeResult);

      const resultDTO = IncidentTypeMap.toDTO(savedIncidentType);

      return Result.ok<IIncidentTypeDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async updateIncidentType(incidentTypeDTO: IIncidentTypeDTO): Promise<Result<IIncidentTypeDTO>> {
    try {
      const incidentType = await this.incidentTypeRepo.findByCode(incidentTypeDTO.code);

      if (incidentType === null) {
        return Result.fail<IIncidentTypeDTO>('Incident type not found');
      }

      // Validate parent type exists if provided
      if (incidentTypeDTO.parentTypeId) {
        const parentType = await this.incidentTypeRepo.findByDomainId(incidentTypeDTO.parentTypeId);
        if (parentType === null) {
          return Result.fail<IIncidentTypeDTO>('Parent incident type not found');
        }

        // Prevent circular reference - cannot be its own parent
        if (incidentTypeDTO.parentTypeId === incidentType.id.toString()) {
          return Result.fail<IIncidentTypeDTO>('Incident type cannot be its own parent');
        }

        // Prevent circular reference - cannot set a descendant as parent
        const descendants = await this.incidentTypeRepo.findByParentTypeId(incidentType.id.toString());
        const isDescendant = descendants.some(desc => desc.id.toString() === incidentTypeDTO.parentTypeId);
        if (isDescendant) {
          return Result.fail<IIncidentTypeDTO>('Cannot set a child incident type as parent (circular reference)');
        }
      }

      const nameResult = incidentType.updateName(incidentTypeDTO.name);
      if (nameResult.isFailure) {
        return Result.fail<IIncidentTypeDTO>(nameResult.error);
      }

      const descriptionResult = incidentType.updateDescription(incidentTypeDTO.description);
      if (descriptionResult.isFailure) {
        return Result.fail<IIncidentTypeDTO>(descriptionResult.error);
      }

      const severityResult = incidentType.updateSeverity(incidentTypeDTO.severity);
      if (severityResult.isFailure) {
        return Result.fail<IIncidentTypeDTO>(severityResult.error);
      }

      const parentResult = incidentType.updateParentType(incidentTypeDTO.parentTypeId);
      if (parentResult.isFailure) {
        return Result.fail<IIncidentTypeDTO>(parentResult.error);
      }

      await this.incidentTypeRepo.save(incidentType);

      const resultDTO = IncidentTypeMap.toDTO(incidentType);

      return Result.ok<IIncidentTypeDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async getAllIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>> {
    try {
      const incidentTypes = await this.incidentTypeRepo.findAll();

      const incidentTypeDTOs = incidentTypes.map(it => IncidentTypeMap.toDTO(it));

      // Enrich with parent names
      for (const dto of incidentTypeDTOs) {
        if (dto.parentTypeId) {
          const parentType = await this.incidentTypeRepo.findByDomainId(dto.parentTypeId);
          if (parentType) {
            dto.parentTypeName = parentType.name.value;
          }
        }
      }

      return Result.ok<IIncidentTypeDTO[]>(incidentTypeDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentTypesByParent(parentTypeId: string): Promise<Result<IIncidentTypeDTO[]>> {
    try {
      const incidentTypes = await this.incidentTypeRepo.findByParentTypeId(parentTypeId);

      const incidentTypeDTOs = incidentTypes.map(it => IncidentTypeMap.toDTO(it));

      return Result.ok<IIncidentTypeDTO[]>(incidentTypeDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getRootIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>> {
    try {
      const incidentTypes = await this.incidentTypeRepo.findRootTypes();

      const incidentTypeDTOs = incidentTypes.map(it => IncidentTypeMap.toDTO(it));

      return Result.ok<IIncidentTypeDTO[]>(incidentTypeDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentTypeHierarchy(): Promise<Result<any>> {
    try {
      const rootTypes = await this.incidentTypeRepo.findRootTypes();

      const buildHierarchy = async (incidentType: IncidentType): Promise<any> => {
        const dto = IncidentTypeMap.toDTO(incidentType);
        const children = await this.incidentTypeRepo.findByParentTypeId(incidentType.id.toString());

        return {
          ...dto,
          children: await Promise.all(children.map(child => buildHierarchy(child)))
        };
      };

      const hierarchy = await Promise.all(rootTypes.map(rt => buildHierarchy(rt)));

      return Result.ok<any>(hierarchy);
    } catch (e) {
      throw e;
    }
  }

  public async deleteIncidentType(code: string): Promise<Result<void>> {
    try {
      const incidentType = await this.incidentTypeRepo.findByCode(code);

      if (incidentType === null) {
        return Result.fail<void>('Incident type not found');
      }

      // Check if has children
      const children = await this.incidentTypeRepo.findByParentTypeId(incidentType.id.toString());
      if (children.length > 0) {
        return Result.fail<void>('Cannot delete incident type with child types');
      }

      const deleted = await this.incidentTypeRepo.delete(code);

      if (!deleted) {
        return Result.fail<void>('Failed to delete incident type');
      }

      return Result.ok<void>();
    } catch (e) {
      throw e;
    }
  }

  public async getNextCode(): Promise<Result<string>> {
    try {
      const nextCode = await this.incidentTypeRepo.getNextCode();
      return Result.ok<string>(nextCode);
    } catch (e) {
      throw e;
    }
  }
}

