export default interface IIncidentTypeDTO {
  id?: string;
  code: string;
  name: string;
  description: string;
  severity: string; // 'Minor', 'Major', or 'Critical'
  parentTypeId?: string; // ID of parent incident type (for hierarchy)
  parentTypeName?: string; // Name of parent type (for display purposes)
}

