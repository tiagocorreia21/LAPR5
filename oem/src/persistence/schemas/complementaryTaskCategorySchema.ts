import { IComplementaryTaskCategoryPersistence } from '../../dataschema/IComplementaryTaskCategoryPersistence';
import mongoose from 'mongoose';

const ComplementaryTaskCategorySchema = new mongoose.Schema(
  {
    domainId: { type: String, unique: true, required: true },
    identifier: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    duration: { type: Number, required: true }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IComplementaryTaskCategoryPersistence & mongoose.Document>('ComplementaryTaskCategory', ComplementaryTaskCategorySchema);
