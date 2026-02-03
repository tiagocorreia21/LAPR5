import { ComplementaryTaskCategory } from '../domain/complementaryTaskCategories/complementaryTaskCategory';
import { Mapper } from '../core/infra/Mapper';
import IComplementaryTaskCategoryDTO from '../dto/IComplementaryTaskCategoryDTO';
import { UniqueEntityID } from '../core/domain/UniqueEntityID';
import { Document, Model } from 'mongoose';
import { IComplementaryTaskCategoryPersistence } from '../dataschema/IComplementaryTaskCategoryPersistence';

export class ComplementaryTaskCategoryMap extends Mapper<ComplementaryTaskCategory> {

  public static toDTO(complementaryTaskCategory: ComplementaryTaskCategory): IComplementaryTaskCategoryDTO {
    return {
      identifier: complementaryTaskCategory.identifier.value,
      name: complementaryTaskCategory.name.value,
      description: complementaryTaskCategory.description.description,
      duration: complementaryTaskCategory.duration.duration
    } as IComplementaryTaskCategoryDTO;
  }

  public static toDomain(complementaryTaskCategory: any | Model<IComplementaryTaskCategoryPersistence & Document>): ComplementaryTaskCategory {

    const complementaryTaskCategoryDTO: IComplementaryTaskCategoryDTO = {
      identifier: complementaryTaskCategory.identifier,
      name: complementaryTaskCategory.name,
      description: complementaryTaskCategory.description,
      duration: complementaryTaskCategory.duration
    };

    const complementaryTaskCategoryOrError = ComplementaryTaskCategory.create(
      complementaryTaskCategoryDTO,
      new UniqueEntityID(complementaryTaskCategory.domainId)
    );

    complementaryTaskCategoryOrError.isFailure ? console.log(complementaryTaskCategoryOrError.error) : '';

    return complementaryTaskCategoryOrError.isSuccess ? complementaryTaskCategoryOrError.getValue() : null;
  }

  public static toPersistence(complementaryTaskCategory: ComplementaryTaskCategory): any {
    return {
      domainId: complementaryTaskCategory.id.toString(),
      identifier: complementaryTaskCategory.identifier.value,
      name: complementaryTaskCategory.name.value,
      description: complementaryTaskCategory.description.description,
      duration: complementaryTaskCategory.duration.duration
    };
  }
}

