import { Inject, Service } from 'typedi';
import IComplementaryTaskCategoryRepo from '../services/IRepos/IComplementaryTaskCategoryRepo';
import { ComplementaryTaskCategory } from '../domain/complementaryTaskCategories/complementaryTaskCategory';
import { ComplementaryTaskCategoryId } from '../domain/complementaryTaskCategories/complementaryTaskCategoryId';
import { Document, FilterQuery, Model } from 'mongoose';
import { IComplementaryTaskCategoryPersistence } from '../dataschema/IComplementaryTaskCategoryPersistence';
import { ComplementaryTaskCategoryMap } from '../mappers/ComplementaryTaskCategoryMap';

@Service()
export default class ComplementaryTaskCategoryRepo implements IComplementaryTaskCategoryRepo {
  constructor(
    @Inject('complementaryTaskCategorySchema') private complementaryTaskCategorySchema: Model<IComplementaryTaskCategoryPersistence & Document>,
    @Inject('logger') private logger,
  ) {}

  public async exists(complementaryTaskCategory: ComplementaryTaskCategory): Promise<boolean> {

    const idX = complementaryTaskCategory.id.toValue ? complementaryTaskCategory.id.toValue() : complementaryTaskCategory.id;

    const query = { domainId: idX };
    const complementaryTaskCategoryDocument = await this.complementaryTaskCategorySchema.findOne(query as FilterQuery<IComplementaryTaskCategoryPersistence & Document>);

    return !!complementaryTaskCategoryDocument === true;
  }

  public async save(complementaryTaskCategory: ComplementaryTaskCategory): Promise<ComplementaryTaskCategory> {

    const idValue = complementaryTaskCategory.id.toString();

    // Search for existing document by domainId
    const query = { domainId: idValue };
    let complementaryTaskCategoryDocument = await this.complementaryTaskCategorySchema.findOne(query);

    try {

      if (complementaryTaskCategoryDocument === null) {
        const rawComplementaryTaskCategory: any = ComplementaryTaskCategoryMap.toPersistence(complementaryTaskCategory);

        const complementaryTaskCategoryCreated = await this.complementaryTaskCategorySchema.create(rawComplementaryTaskCategory);

        return ComplementaryTaskCategoryMap.toDomain(complementaryTaskCategoryCreated);

      } else {

        complementaryTaskCategoryDocument.identifier = complementaryTaskCategory.identifier.value;
        complementaryTaskCategoryDocument.name = complementaryTaskCategory.name.value;
        complementaryTaskCategoryDocument.description = complementaryTaskCategory.description.description;
        complementaryTaskCategoryDocument.duration = complementaryTaskCategory.duration.duration;

        await complementaryTaskCategoryDocument.save();

        return complementaryTaskCategory;
      }
    } catch (err) {
      throw err;
    }
  }

  public async findByDomainId(categoryId: ComplementaryTaskCategoryId | string): Promise<ComplementaryTaskCategory> {

    const idValue = categoryId.toString();
    const query = { domainId: parseInt(idValue) || idValue };

    const complementaryTaskCategoryRecord = await this.complementaryTaskCategorySchema.findOne(query as FilterQuery<IComplementaryTaskCategoryPersistence & Document>);

    if (complementaryTaskCategoryRecord != null) {
      return ComplementaryTaskCategoryMap.toDomain(complementaryTaskCategoryRecord);
    }
    else
      return null;
  }

  public async findByIdentifier(identifier: string): Promise<ComplementaryTaskCategory> {

    const query = { identifier: identifier };
    const complementaryTaskCategoryRecord = await this.complementaryTaskCategorySchema.findOne(query as FilterQuery<IComplementaryTaskCategoryPersistence & Document>);

    if (complementaryTaskCategoryRecord != null) {
      return ComplementaryTaskCategoryMap.toDomain(complementaryTaskCategoryRecord);
    }
    else
      return null;
  }

  public async getAll(): Promise<ComplementaryTaskCategory[]> {

    const complementaryTaskCategoryRecords = await this.complementaryTaskCategorySchema.find();

    if (complementaryTaskCategoryRecords != null) {
      return complementaryTaskCategoryRecords.map(record => ComplementaryTaskCategoryMap.toDomain(record));
    }
    else
      return [];
  }

  public async delete(complementaryTaskCategory: ComplementaryTaskCategory): Promise<void> {

    const identifierValue = complementaryTaskCategory.identifier.value;
    const query = { identifier: identifierValue };

    try {

      await this.complementaryTaskCategorySchema.deleteOne(query as FilterQuery<IComplementaryTaskCategoryPersistence & Document>);

    } catch (err) {
      throw err;
    }
  }

}
