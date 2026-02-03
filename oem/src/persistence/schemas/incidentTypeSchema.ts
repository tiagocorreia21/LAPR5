import { IIncidentTypePersistence } from '../../dataschema/IIncidentTypePersistence';
import mongoose from 'mongoose';

const IncidentTypeSchema = new mongoose.Schema(
  {
    domainId: { type: String, unique: true, required: true },
    code: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    severity: { 
      type: String, 
      required: true,
      enum: ['Minor', 'Major', 'Critical']
    },
    parentTypeId: { type: String, required: false }
  },
  {
    timestamps: true
  }
);

// Index for hierarchical queries
IncidentTypeSchema.index({ parentTypeId: 1 });
IncidentTypeSchema.index({ code: 1 });

export default mongoose.model<IIncidentTypePersistence & mongoose.Document>('IncidentType', IncidentTypeSchema);

