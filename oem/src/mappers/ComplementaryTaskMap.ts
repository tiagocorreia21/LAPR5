import { ComplementaryTask } from '../domain/complementary_tasks/complementaryTask';
import { Mapper } from '../core/infra/Mapper';
import { IComplementaryTaskDTO } from '../dto/IComplementaryTaskDTO';
import { UniqueEntityID } from '../core/domain/UniqueEntityID';
import { Document, Model } from 'mongoose';
import { IComplementaryTaskPersistence } from '../dataschema/IComplementaryTaskPersistence';

export class ComplementaryTaskMap extends Mapper<ComplementaryTask>{

  public static toDTO(complementaryTask : ComplementaryTask) : IComplementaryTaskDTO {
    return {
      identifier: complementaryTask.identifier.value,
      responsibleTeam: complementaryTask.responsibleTeam.value,
      categoryId: complementaryTask.categoryId.toValue(),
      mode: complementaryTask.mode === 0 ? 'PARALLEL' : 'BLOCKING',
      status: complementaryTask.status === 'ONGOING' ? 'ONGOING' : 'COMPLETED',
      vesselVisitId: complementaryTask.vesselVisitId,
      startTime: complementaryTask.startTime?.toISOString(),
      endTime: complementaryTask.endTime?.toISOString(),
      notes: complementaryTask.notes
    } as IComplementaryTaskDTO;
  }

  public static toDomain (complementaryTask: any | Model<IComplementaryTaskPersistence & Document>) : ComplementaryTask {

    const complementaryTaskOrError = ComplementaryTask.create(
      complementaryTask,
      new UniqueEntityID(complementaryTask.domainId)
    );

    complementaryTaskOrError.isFailure ? console.log(complementaryTaskOrError.error) : '';

    return complementaryTaskOrError.isSuccess ? complementaryTaskOrError.getValue() : null;
  }

  public static toPersistence (complementaryTask : ComplementaryTask) : any {
    return {
      domainId: complementaryTask.id.toString(),
      identifier: complementaryTask.identifier.value,
      responsibleTeam: complementaryTask.responsibleTeam.value,
      categoryId: complementaryTask.categoryId.toValue(),
      mode: complementaryTask.mode === 0 ? 'PARALLEL' : 'BLOCKING',
      status: complementaryTask.status === 'ONGOING' ? 'ONGOING' : 'COMPLETED',
      vesselVisitId: complementaryTask.vesselVisitId,
      startTime: complementaryTask.startTime?.toISOString(),
      endTime: complementaryTask.endTime?.toISOString(),
      notes: complementaryTask.notes
    }
  }
}
