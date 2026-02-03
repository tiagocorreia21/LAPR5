import { IComplementaryTaskPersistence } from '../../dataschema/IComplementaryTaskPersistence';
import mongoose from 'mongoose';

const ComplementaryTaskSchema = new mongoose.Schema(
  {
    domainId: { type: String, unique: true, required: true },
    identifier: { type: String, unique: true, required: true },
    responsibleTeam: { type: String, required: true },
    categoryId: { type: String, required: true, index: true },
    mode: { type: String, required: true },
    status: { type: String, required: true },
    vesselVisitId: { type: String, required: false, index: true },
    startTime: { type: String, required: false },
    endTime: { type: String, required: false },
    notes: { type: String, required: false }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IComplementaryTaskPersistence & mongoose.Document>('ComplementaryTask', ComplementaryTaskSchema);
