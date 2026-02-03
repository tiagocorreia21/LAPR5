export interface IComplementaryTaskDTO {
  identifier : string;
  responsibleTeam : string;
  categoryId : string;
  mode : string;
  status : string;
  vesselVisitId? : string;
  startTime? : string;
  endTime? : string;
  notes? : string;
}
