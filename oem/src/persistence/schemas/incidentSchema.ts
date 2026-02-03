import { IIncidentPersistence } from '../../dataschema/IIncidentPersistence';
import mongoose from 'mongoose';

const IncidentSchema = new mongoose.Schema(
  {
    domainId: { type: String, unique: true, required: true },
    identifier: { type: String, unique: true, required: true },
    incidentTypeId: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: false },
    severity: { 
      type: String, 
      required: true,
      enum: ['Minor', 'Major', 'Critical']
    },
    description: { type: String, required: true },
    responsibleUserId: { type: String, required: true },
    status: {
      type: String,
      required: true,
      enum: ['ACTIVE', 'RESOLVED'],
      default: 'ACTIVE'
    },
    affectedVVEs: { type: [String], default: [] },
    affectsAllOngoing: { type: Boolean, default: false },
    affectsUpcoming: { type: Boolean, default: false },
    duration: { type: Number, required: false }
  },
  {
    timestamps: true
  }
);

// Indexes for efficient queries
IncidentSchema.index({ identifier: 1 });
IncidentSchema.index({ incidentTypeId: 1 });
IncidentSchema.index({ status: 1 });
IncidentSchema.index({ startTime: 1 });
IncidentSchema.index({ severity: 1 });
IncidentSchema.index({ responsibleUserId: 1 });
IncidentSchema.index({ affectedVVEs: 1 });

export default mongoose.model<IIncidentPersistence & mongoose.Document>('Incident', IncidentSchema);

