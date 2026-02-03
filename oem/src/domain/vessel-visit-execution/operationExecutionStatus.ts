/**
 * Status enum for individual executed operations
 * Tracks the execution state of each operation in a VVE
 */
export enum OperationExecutionStatus {
  PLANNED = 'PLANNED',       // Operation is planned but not yet started
  STARTED = 'STARTED',       // Operation has been started
  COMPLETED = 'COMPLETED',   // Operation completed successfully
  DELAYED = 'DELAYED',       // Operation is running behind schedule
  CANCELLED = 'CANCELLED'    // Operation was cancelled
}

export default OperationExecutionStatus;

