/**
 * DTO for updating berthing information of a Vessel Visit Execution
 * US 4.1.8 - Update VVE Berth Time and Dock
 */
export interface IBerthingUpdateDTO {
  actualBerthTime: string; // ISO 8601 timestamp
  actualDockId: string;
}
