/**
 * Dock Model
 *
 * Interface representing a dock in the port system.
 * Maps to the backend DockDto.
 */
export interface Dock {
  id?: string;
  name: string;
  dockside: string;
  location: number;
  maxTeu: number;
  maxDraft: number;
  resourceIds?: string[];
  allowedVesselTypeIds?: string[];
}

/**
 * Create Dock Request
 *
 * Interface for creating a new dock.
 * Maps to the backend DockDto (for POST requests).
 */
export interface CreateDockRequest {
  name: string;
  dockside: string;
  location: number;
  maxTeu: number;
  maxDraft: number;
  resourceIds?: string[];
  allowedVesselTypeIds?: string[];
}

/**
 * Update Dock Request
 *
 * Interface for updating an existing dock.
 * Maps to the backend DockEditDto.
 */
export interface UpdateDockRequest {
  name?: string;
  dockside?: string;
  location?: number;
  maxTeu?: number;
  maxDraft?: number;
  resourceIds?: string[];
  status?: DockStatus;
  allowedVesselTypeIds?: string[];
}

/**
 * Dock Status Enum
 *
 * Matches the backend DockStatus enum:
 * AVAILABLE = 0
 * OCCUPIED = 1
 * MAINTENANCE = 2
 */
export enum DockStatus {
  AVAILABLE = 0,
  OCCUPIED = 1,
  MAINTENANCE = 2
}

/**
 * Dock Search Parameters
 *
 * Parameters for searching/filtering docks
 */
export interface DockSearchParams {
  name?: string;
  vesselType?: string;
  location?: string;
}

/**
 * Simplified Dock DTO
 * US 4.1.8 - Used for dropdown selection in berthing update
 * Maps to PortFacilitiesClient response from legacy backend
 */
export interface DockDTO {
  id: string;
  code?: string;
  name?: string;
  location?: string;
}

/**
 * Get Docks Response
 * US 4.1.8 - Response from /api/portFacilities/docks
 */
export interface GetDocksResponseDTO {
  success: boolean;
  docks: DockDTO[];
}
