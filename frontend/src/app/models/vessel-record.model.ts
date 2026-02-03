export interface VesselRecordDTO {
  id?: any;
  uniqueIdentifier: string;
  imoNumber: string;
  vesselName: string;
  vesselTypeId: string;
  operator: string;
}

export interface VesselRecordEditDTO {
  imoNumber?: string;
  vesselName?: string;
  vesselTypeId?: string;
  operator?: string;
}
