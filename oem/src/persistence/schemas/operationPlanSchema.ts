import { IOperationPlanPersistence } from '../../dataschema/IOperationPlanPersistence';
import mongoose from 'mongoose';

const OperationPlanSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    vvnId: { type: String, required: true, index: true },
    targetDay: { type: Date, required: true, index: true },
    dockId: { type: String, required: true },
    status: { type: String, required: true, enum: ['DRAFT', 'SCHEDULED', 'SUPERSEDED', 'CANCELLED'] },
    createdAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
    algorithmUsed: { type: String, required: true },
    plannedStart: { type: Date, required: true },
    plannedEnd: { type: Date, required: true },
    totalOperations: { type: Number, required: true },
    operations: [
      {
        sequenceNumber: { type: Number, required: true },
        taskType: { 
          type: String, 
          required: true,
          enum: ['UNLOAD_CONTAINER', 'LOAD_CONTAINER', 'MOVE_TO_YARD', 'STACK_IN_YARD', 'MOVE_TO_WAREHOUSE']
        },
        plannedStart: { type: Date, required: true },
        plannedEnd: { type: Date, required: true },
        assignedResources: {
          craneIds: [{ type: String }],
          truckIds: [{ type: String }],
          staffIds: [{ type: String }],
          storageAreaId: { type: String }
        },
        notes: { type: String }
      }
    ]
  },
  {
    timestamps: false, // We manage timestamps manually
  },
);

// Index for finding plans by day
OperationPlanSchema.index({ targetDay: 1 });

// Index for finding plan by VVN
OperationPlanSchema.index({ vvnId: 1 }, { unique: true });

export default mongoose.model<IOperationPlanPersistence & mongoose.Document>(
  'OperationPlan',
  OperationPlanSchema,
);

