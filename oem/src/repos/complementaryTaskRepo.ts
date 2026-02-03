import { Inject, Service } from 'typedi';
import IComplementaryTaskRepo from '../services/IRepos/IComplementaryTaskRepo';
import { ComplementaryTask } from "../domain/complementary_tasks/complementaryTask";
import { Document, FilterQuery, Model } from 'mongoose';
import { IComplementaryTaskPersistence } from '../dataschema/IComplementaryTaskPersistence';
import { ComplementaryTaskMap } from '../mappers/ComplementaryTaskMap';

@Service()
export default class ComplementaryTaskRepo implements IComplementaryTaskRepo {

  constructor(
    @Inject('complementaryTaskSchema') private complementaryTaskSchema: Model<IComplementaryTaskPersistence & Document>,
    @Inject('logger') private logger,
  ) {}

  public async exists(complementaryTask: ComplementaryTask): Promise<boolean> {

    const idX = complementaryTask.id.toValue ? complementaryTask.id.toValue() : complementaryTask.id;

    const query = { domainId: idX};
    const complementaryTaskDocument = await this.complementaryTaskSchema.findOne( query as FilterQuery<IComplementaryTaskPersistence & Document>);

    return !!complementaryTaskDocument === true;
  }

  public async save(complementaryTask: ComplementaryTask): Promise<ComplementaryTask> {

    const idValue = complementaryTask.id.toString();

    // Search for existing document by domainId
    const query = { domainId: idValue };
    let complementaryTaskDocument = await this.complementaryTaskSchema.findOne( query );

    try {

      if (complementaryTaskDocument === null) {
        const rawComplementaryTask: any = ComplementaryTaskMap.toPersistence(complementaryTask);

        const complementaryTaskCreated = await this.complementaryTaskSchema.create(rawComplementaryTask);

        return ComplementaryTaskMap.toDomain(complementaryTaskCreated);

      } else {

        complementaryTaskDocument.identifier = complementaryTask.identifier.value;
        complementaryTaskDocument.responsibleTeam = complementaryTask.responsibleTeam.value;
        complementaryTaskDocument.categoryId = complementaryTask.categoryId.toValue().toString();
        complementaryTaskDocument.mode = complementaryTask.mode.toString();
        complementaryTaskDocument.status = complementaryTask.status.toString();

        await complementaryTaskDocument.save();

        return complementaryTask;
      }
    } catch (err) {
      throw err;
    }
  }

  public async findById(id: string): Promise<ComplementaryTask> {

    const query = { domainId: parseInt(id) || id };
    const complementaryTaskRecord = await this.complementaryTaskSchema.findOne( query as FilterQuery<IComplementaryTaskPersistence & Document> );

    if (complementaryTaskRecord != null) {
      return ComplementaryTaskMap.toDomain(complementaryTaskRecord);

    } else {
      return null;
    }
  }

  public async findByIdentifier(identifier: string): Promise<ComplementaryTask> {

    const query = { identifier: identifier };
    const complementaryTaskRecord = await this.complementaryTaskSchema.findOne( query as FilterQuery<IComplementaryTaskPersistence & Document> );

    if (complementaryTaskRecord != null) {
      return ComplementaryTaskMap.toDomain(complementaryTaskRecord);

    } else {
      return null;
    }
  }

  public async getAll(): Promise<ComplementaryTask[]> {

    const complementaryTaskRecords = await this.complementaryTaskSchema.find();

    if (complementaryTaskRecords != null) {
      return complementaryTaskRecords.map(record => ComplementaryTaskMap.toDomain(record));

    } else
      return [];
  }

  public async delete(complementaryTask: ComplementaryTask): Promise<void> {

    const identifierValue = complementaryTask.identifier.value;
    const query = { identifier: identifierValue };

    try {

      await this.complementaryTaskSchema.deleteOne(query as FilterQuery<IComplementaryTaskPersistence & Document>);

    } catch (err) {
      throw err;
    }
  }

}
