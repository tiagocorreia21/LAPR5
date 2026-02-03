export interface ShippingAgentRepresentative {
  name: string;
  email: string;
  phoneNumber: string;
  citizenId: string;
  shippingAgentOrganizationId: number;
}

export interface ShippingAgentRepresentativeDTO {
  id?: number;
  name: string;
  email: string;
  phoneNumber: string;
  citizenId: string;
  shippingAgentOrganizationId: number;
}

export interface ShippingAgentRepresentativeCreateDTO {
  name: string;
  email: string;
  phoneNumber: string;
  citizenId: string;
  shippingAgentOrganizationId: number;
}

export interface ShippingAgentRepresentativeUpdateDTO {
  name?: string;
  email?: string;
  phoneNumber?: string;
  citizenId?: string;
  shippingAgentOrganizationId?: number;
}
