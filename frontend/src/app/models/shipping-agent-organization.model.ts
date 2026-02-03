export interface ShippingAgentOrganization {
  legalName: string;
  alternativeName?: string;
  identifier: string;
  street: string;
  postalCode: string;
  taxNumber: string;
}

export interface ShippingAgentOrganizationDTO {
  id?: number;
  legalName: string;
  alternativeName?: string;
  identifier: string;
  street: string;
  postalCode: string;
  taxNumber: string;
}

export interface ShippingAgentOrganizationCreateDTO {
  legalName: string;
  alternativeName?: string;
  identifier: string;
  street: string;
  postalCode: string;
  taxNumber: string;
}

export interface ShippingAgentOrganizationUpdateDTO {
  legalName?: string;
  alternativeName?: string;
  identifier?: string;
  street?: string;
  postalCode?: string;
  taxNumber?: string;
}

