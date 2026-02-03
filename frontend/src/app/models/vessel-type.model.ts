export interface VesselTypeDTO {
  id?: any;
  uniqueIdentifier: string;
  name: string;
  description: string;
  capacityValue: number;
  category: string;
  maxRows: number;
  maxBays: number;
  maxTiers: number;
}

export interface VesselTypeEditDTO {
  name?: string;
  description?: string;
  capacityValue?: number;
  category?: string;
  maxRows?: number;
  maxBays?: number;
  maxTiers?: number;
}

export enum CategoryType {
  FeederVessels = 'FeederVessels',
  PanamaxVessels = 'PanamaxVessels',
  PostPanamaxVessels = 'PostPanamaxVessels',
  UltraLargeContainerVessels = 'UltraLargeContainerVessels'
}



