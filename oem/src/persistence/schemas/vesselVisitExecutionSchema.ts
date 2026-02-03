import { IVesselVisitExecutionPersistence } from '../../dataschema/IVesselVisitExecutionPersistence';
import mongoose from 'mongoose';

const VesselVisitExecutionSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, unique: true },
    vvnId: { type: String, required: true },
    vesselIdentifier: { type: String, required: true },
    creatorUserId: { type: String, required: true },
    operationPlanIdentifier: { type: String },
    actualArrival: { type: Date },
    actualBerth: { type: Date },
    actualUnberth: { type: Date },
    actualDeparture: { type: Date },
    status: { type: String, required: true },
    totalTurnaroundTime: { type: Number },
    berthOccupancyTime: { type: Number },
    waitingTimeForBerthing: { type: Number },
    arrivalDelay: { type: Number },
    departureDelay: { type: Number },
    operationDelays: { type: Number },
    // Vessel information (for US 4.1.5 - Missing Operation Plans display)
    vesselName: { type: String },
    vesselType: { type: String },
    vesselIMO: { type: String },
    cargo: { type: String },
    agent: { type: String },
    assignedDock: { type: String },

    // US 4.1.8 - Berthing information and warnings
    actualDockId: { type: String },
    plannedDockId: { type: String },
    warnings: [
      {
        id: { type: String, required: true },
        type: { type: String, required: true, enum: ['DOCK_MISMATCH', 'DELAY', 'OTHER'] },
        message: { type: String, required: true },
        timestamp: { type: Date, required: true },
        createdBy: { type: String, required: true },
      },
    ],

    executedOperations: [
      {
        sequenceNumber: { type: Number, required: true },
        taskType: { 
          type: String, 
          required: true,
          enum: ['UNLOAD_CONTAINER', 'LOAD_CONTAINER', 'MOVE_TO_YARD', 'STACK_IN_YARD', 'MOVE_TO_WAREHOUSE']
        },
        plannedStart: { type: Date, required: true },
        plannedEnd: { type: Date, required: true },
        actualStart: { type: Date },
        actualEnd: { type: Date },
        plannedResources: {
          craneIds: [{ type: String }],
          truckIds: [{ type: String }],
          staffIds: [{ type: String }],
          storageAreaId: { type: String }
        },
        actualResources: {
          craneIds: [{ type: String }],
          truckIds: [{ type: String }],
          staffIds: [{ type: String }],
          storageAreaId: { type: String }
        },
        status: { 
          type: String, 
          required: true,
          enum: ['PLANNED', 'STARTED', 'COMPLETED', 'DELAYED', 'CANCELLED']
        },
        notes: { type: String },
        operatorId: { type: String },
        lastUpdatedAt: { type: Date }
      }
    ],
  },
  {
    timestamps: true,
  },
);

export default mongoose.model<IVesselVisitExecutionPersistence & mongoose.Document>(
  'VesselVisitExecution',
  VesselVisitExecutionSchema,
);
