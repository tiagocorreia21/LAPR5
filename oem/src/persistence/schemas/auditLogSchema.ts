import { IAuditLogPersistence } from '../../dataschema/IAuditLogPersistence';
import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, required: true, index: true },
    userId: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, required: true, index: true },
    changedFields: [
      {
        field: { type: String, required: true },
        oldValue: { type: mongoose.Schema.Types.Mixed },
        newValue: { type: mongoose.Schema.Types.Mixed },
      },
    ],
    success: { type: Boolean, required: true },
    errorMessage: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
    correlationId: { type: String, index: true },
  },
  {
    timestamps: false, // We use our own timestamp field
  },
);

// Index for querying audit logs by entity
AuditLogSchema.index({ entityType: 1, entityId: 1, timestamp: -1 });

// Index for querying audit logs by user and action
AuditLogSchema.index({ userId: 1, action: 1, timestamp: -1 });

export default mongoose.model<IAuditLogPersistence & mongoose.Document>('AuditLog', AuditLogSchema);
