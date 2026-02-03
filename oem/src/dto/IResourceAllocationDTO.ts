/**
 * Query DTO for resource allocation
 */
export interface IResourceAllocationQueryDTO {
  resourceId: string;
  resourceType: 'crane' | 'truck' | 'staff' | 'storageArea';
  from: string; // ISO date format YYYY-MM-DD
  to: string; // ISO date format YYYY-MM-DD
}

/**
 * Response DTO for resource allocation query
 */
export interface IResourceAllocationResponseDTO {
  resourceId: string;
  resourceType: 'crane' | 'truck' | 'staff' | 'storageArea';
  from: string;
  to: string;
  totalAllocatedTimeMinutes: number;
  totalOperations: number;
  operations: IResourceOperationDetailDTO[];
}

/**
 * Details of an operation using the resource
 */
export interface IResourceOperationDetailDTO {
  planId: string;
  vvnId: string;
  targetDay: string;
  sequenceNumber: number;
  taskType: string;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  durationMinutes: number;
}

