using DDDSample1.Domain.Shared;
using Domain.IRepository;
using Domain.Model.VesselVisitNotification;
using Application.IServices;
using Domain.DTO.VesselVisitNotification;
using Domain.Model.CargoManifest;
using Domain.Model.Container;
using Domain.Model.Dock;
using Domain.Model.Vessel;
using Domain.Model.ShippingAgentRepresentative;
using TodoApi.Models.Shared;

namespace Application.Services;

public class VesselVisitNotificationsService : IVesselVisitNotificationsService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IVesselVisitNotificationRepository _repo;
    private readonly ICargoManifestRepository _cargoManifestRepo;
    private readonly IContainerRepository _containerRepo;
    private readonly IVesselRecordRepository _vesselRecordRepo;
    private readonly IShippingAgentRepresentativeRepository _shippingAgentRepRepo;
    private readonly IDockRepository _dockRepo;

    public VesselVisitNotificationsService(
        IUnitOfWork unitOfWork, 
        IVesselVisitNotificationRepository repo,
        ICargoManifestRepository cargoManifestRepo,
        IContainerRepository containerRepo,
        IVesselRecordRepository vesselRecordRepo,
        IShippingAgentRepresentativeRepository shippingAgentRepRepo,
        IDockRepository dockRepo)
    {
        this._unitOfWork = unitOfWork;
        this._repo = repo;
        this._cargoManifestRepo = cargoManifestRepo;
        this._containerRepo = containerRepo;
        this._vesselRecordRepo = vesselRecordRepo;
        this._shippingAgentRepRepo = shippingAgentRepRepo;
        this._dockRepo = dockRepo;
    }

    public async Task<List<VisitNotificationDto>> GetAllVisitNotificationsAsync()
    {
        var list = await this._repo.GetAllAsync();
        
        List<VisitNotificationDto> visitDtos = new List<VisitNotificationDto>();
        foreach (var visit in list)
        {
            var dto = MapToDto(visit);
            visitDtos.Add(dto);
        }
        
        return visitDtos;
    }

    public async Task<VisitNotificationDto?> GetVisitNotificationByIdAsync(VisitNotificationID id)
    {
        var visit = await this._repo.GetByIdAsync(id.AsString());
        if (visit == null) return null;
        
        return MapToDto(visit);
    }

    public async Task<VisitNotificationDto> CreateVisitNotificationAsync(VisitNotificationDto dto)
    {
        // Validação: CrewInfo é obrigatório
        if (string.IsNullOrWhiteSpace(dto.CaptainName))
        {
            throw new BusinessRuleValidationException("Captain name is required.");
        }

        if (dto.CrewCount <= 0)
        {
            throw new BusinessRuleValidationException("Crew count must be greater than 0.");
        }

        if (dto.SafetyOfficers == null)
        {
            throw new BusinessRuleValidationException("Safety officers list cannot be null.");
        }

        // Validação: ETA é obrigatório
        if (dto.EntryDate == default)
        {
            throw new BusinessRuleValidationException("Entry date (ETA) is required.");
        }

        // Validação: VesselRecordId é obrigatório
        if (string.IsNullOrWhiteSpace(dto.VesselRecordId))
        {
            throw new BusinessRuleValidationException("Vessel record ID is required.");
        }

        // Validar se o VesselRecord existe
        var vesselExists = await _vesselRecordRepo.GetByIdAsync(dto.VesselRecordId);
        if (vesselExists == null)
        {
            throw new BusinessRuleValidationException($"Vessel record with ID '{dto.VesselRecordId}' does not exist.");
        }

        // Validação: ETA não pode estar no passado
        if (dto.EntryDate < DateTime.UtcNow)
        {
            throw new BusinessRuleValidationException("Entry date cannot be in the past.");
        }

        // Validação: Se ETD for fornecido, não pode estar no passado
        if (dto.ExitDate.HasValue && dto.ExitDate.Value < DateTime.UtcNow)
        {
            throw new BusinessRuleValidationException("Exit date cannot be in the past.");
        }

        // Validação: ETD deve ser depois de ETA
        if (dto.ExitDate.HasValue && dto.ExitDate.Value <= dto.EntryDate)
        {
            throw new BusinessRuleValidationException("Exit date must be after entry date.");
        }

        // Validação e criação de CargoManifest se containers forem fornecidos
        CargoManifestID? manifestId = null;
        
        if (dto.CargoManifest != null && dto.CargoManifest.Containers != null && dto.CargoManifest.Containers.Any())
        {
            // Validar todos os números ISO antes de criar containers
            foreach (var containerDto in dto.CargoManifest.Containers)
            {
                if (string.IsNullOrWhiteSpace(containerDto.IsoNumber))
                {
                    throw new BusinessRuleValidationException("ISO number is required for all containers.");
                }

                // Tentar fazer parse do número ISO - lança exceção se inválido
                try
                {
                    var isoTest = ISO.Parse(containerDto.IsoNumber);
                    if (!isoTest.IsValid())
                    {
                        throw new BusinessRuleValidationException(
                            $"Invalid ISO number '{containerDto.IsoNumber}': Check digit validation failed.");
                    }
                }
                catch (ArgumentException ex)
                {
                    throw new BusinessRuleValidationException(
                        $"Invalid ISO number '{containerDto.IsoNumber}': {ex.Message}");
                }
            }

            // Criar containers com validação completa
            var containerIds = new List<ContainerID>();
            var cargoTypes = new List<CargoType>();

            foreach (var containerDto in dto.CargoManifest.Containers)
            {
                // Parse e validação do número ISO
                var iso = ISO.Parse(containerDto.IsoNumber);
                
                // Criar Location (Bay, Row, Tier)
                var location = new Location(containerDto.Bay, containerDto.Row, containerDto.Tier);
                
                // Criar Container
                var container = new Container(iso, containerDto.CargoType, location);
                
                // Adicionar ao repositório
                await _containerRepo.AddAsync(container);
                
                // Guardar IDs e tipos para o ManifestEntry
                containerIds.Add(container.Id);
                cargoTypes.Add(containerDto.CargoType);
            }

            // Criar ManifestEntry com os containers
            var manifestEntry = new ManifestEntry(containerIds, cargoTypes);

            // Criar CargoManifest
            manifestId = dto.CargoManifest.Id ?? new CargoManifestID(Guid.NewGuid());
            var cargoManifest = new CargoManifest(manifestId, dto.CargoManifest.ManifestType, manifestEntry);

            // Adicionar ao repositório
            await _cargoManifestRepo.AddAsync(cargoManifest);

            // Atualizar volume automaticamente baseado no número de containers
            if (!dto.Volume.HasValue)
            {
                dto.Volume = dto.CargoManifest.Containers.Count;
            }
        }

        // Criar Value Objects
        var crewInfo = new CrewInfo(dto.CaptainName, dto.CrewCount, dto.SafetyOfficers);
        var eta = new ETA(dto.EntryDate);
        Volume? volume = dto.Volume.HasValue ? new Volume(dto.Volume.Value) : null;
        ETD? etd = dto.ExitDate.HasValue ? new ETD(dto.ExitDate.Value) : null;

        // Criar a entidade - Status é automaticamente PENDING, RejectionReason é null
        var visitId = !string.IsNullOrEmpty(dto.Id) ? new VisitNotificationID(dto.Id) : new VisitNotificationID(Guid.NewGuid());
        
        // Verificar se já existe
        var existingVisit = await this._repo.GetByIdAsync(visitId.AsString());
        if (existingVisit != null)
        {
            throw new BusinessRuleValidationException("A visit notification with this identifier already exists.");
        }

        var visit = new VisitNotification(
            visitId, 
            crewInfo, 
            eta, 
            new VesselRecordID(dto.VesselRecordId), 
            volume, 
            etd, 
            manifestId);

        await this._repo.AddAsync(visit);
        await this._unitOfWork.CommitAsync();

        return MapToDto(visit);
    }

    public async Task<VisitNotificationDto> UpdateVisitNotificationAsync(VisitNotificationDto existingVisitDto, VisitNotificationEditDto dto)
    {
        var visit = await this._repo.GetByIdAsync(existingVisitDto.Id);
        if (visit == null)
        {
            throw new BusinessRuleValidationException("Visit notification not found.");
        }

        if (visit.Status != VisitStatus.IN_PROGRESS)
        {
            throw new BusinessRuleValidationException(
                "Visit notification can only be updated while in progress."
            );
        }
        
        
        // Atualizar Volume (pode ser null)
        if (dto.Volume.HasValue)
        {
            visit.UpdateVolume(new Volume(dto.Volume.Value));
        }

        // Atualizar CrewInfo se algum campo foi fornecido
        if (!string.IsNullOrWhiteSpace(dto.CaptainName) || dto.CrewCount.HasValue || dto.SafetyOfficers != null)
        {
            var captainName = dto.CaptainName ?? existingVisitDto.CaptainName;
            var crewCount = dto.CrewCount ?? existingVisitDto.CrewCount;
            var safetyOfficers = dto.SafetyOfficers ?? existingVisitDto.SafetyOfficers;
            
            visit.UpdateCrewInfo(new CrewInfo(captainName, crewCount, safetyOfficers));
        }

        // Atualizar ETA
        if (dto.EntryDate.HasValue)
        {
            if (dto.EntryDate.Value < DateTime.UtcNow)
            {
                throw new BusinessRuleValidationException("Entry date cannot be in the past.");
            }
            visit.UpdateETA(new ETA(dto.EntryDate.Value));
        }

        // Atualizar ETD
        if (dto.ExitDate.HasValue)
        {
            if (dto.ExitDate.Value < DateTime.UtcNow)
            {
                throw new BusinessRuleValidationException("Exit date cannot be in the past.");
            }
            visit.UpdateETD(new ETD(dto.ExitDate.Value));
        }

        // Associar CargoManifest se fornecido (só pode ser definido uma vez)
        if (dto.CargoManifestId != null)
        {
            visit.AssociateCargoManifest(dto.CargoManifestId);
        }

        // Atualizar Status e RejectionReason com validações de regras de negócio
        if (dto.Status.HasValue)
        {
            // Para aprovar ou rejeitar, use os endpoints dedicados que incluem auditoria
            if (dto.Status.Value == VisitStatus.REJECTED || dto.Status.Value == VisitStatus.APROVED)
            {
                throw new BusinessRuleValidationException(
                    "Use the dedicated Approve or Reject endpoints to change status to APPROVED or REJECTED. " +
                    "These operations require audit logging with officer ID and dock assignment (for approval).");
            }
            else if (dto.Status.Value == VisitStatus.SCHEDULED)
            {
                visit.Schedule();
            }
            else if (dto.Status.Value == VisitStatus.IN_PROGRESS)
            {
                visit.StartProgress();
            }
            else if (dto.Status.Value == VisitStatus.COMPLETED)
            {
                visit.Complete();
            }
            else if (dto.Status.Value == VisitStatus.CANCELLED)
            {
                visit.Cancel();
            }
        }

        await this._unitOfWork.CommitAsync();

        return MapToDto(visit);
    }

    public async Task DeleteVisitNotificationAsync(VisitNotificationDto visitDto)
    {
        var visit = await this._repo.GetByIdAsync(visitDto.Id);
        if (visit == null)
        {
            throw new BusinessRuleValidationException("Visit notification not found.");
        }

        // Regra de negócio: Não permitir deletar visitas em progresso ou completadas
        if (visit.Status == VisitStatus.IN_PROGRESS)
        {
            throw new BusinessRuleValidationException("Cannot delete a visit that is in progress.");
        }

        if (visit.Status == VisitStatus.COMPLETED)
        {
            throw new BusinessRuleValidationException("Cannot delete a completed visit.");
        }

        this._repo.Remove(visit);
        await this._unitOfWork.CommitAsync();
    }

    public async Task<VisitNotificationDto> ApproveVisitNotificationAsync(VisitNotificationID id, DockID dockId, string officerId)
    {
        var visit = await this._repo.GetByIdAsync(id.AsString());
        if (visit == null)
        {
            throw new BusinessRuleValidationException("Visit notification not found.");
        }

        // Regra de negócio: Só pode aprovar se estiver PENDING ou SUBMITTED
        if (visit.Status != VisitStatus.PENDING && visit.Status != VisitStatus.SUBMITTED)
        {
            throw new BusinessRuleValidationException("Only pending or submitted visits can be approved.");
        }

        visit.Approve(dockId, officerId);
        await this._unitOfWork.CommitAsync();

        return await MapToDtoAsync(visit);
    }

    public async Task<VisitNotificationDto> RejectVisitNotificationAsync(VisitNotificationID id, string rejectionReason, string officerId)
    {
        var visit = await this._repo.GetByIdAsync(id.AsString());
        if (visit == null)
        {
            throw new BusinessRuleValidationException("Visit notification not found.");
        }

        // Regra de negócio: Só pode rejeitar se estiver PENDING ou SUBMITTED
        if (visit.Status != VisitStatus.PENDING && visit.Status != VisitStatus.SUBMITTED)
        {
            throw new BusinessRuleValidationException("Only pending or submitted visits can be rejected.");
        }

        if (string.IsNullOrWhiteSpace(rejectionReason))
        {
            throw new BusinessRuleValidationException("Rejection reason is required.");
        }

        visit.Reject(new RejectionReason(rejectionReason), officerId);
        await this._unitOfWork.CommitAsync();

        return await MapToDtoAsync(visit);
    }

    public async Task<VisitNotificationDto> SubmitForApprovalAsync(VisitNotificationID id)
    {
        var visit = await this._repo.GetByIdAsync(id.AsString());
        if (visit == null)
        {
            throw new BusinessRuleValidationException("Visit notification not found.");
        }

        // Delegate validation to aggregate
        visit.SubmitForApproval();
        await this._unitOfWork.CommitAsync();

        return await MapToDtoAsync(visit);
    }

    public async Task<VisitNotificationDto> ResetToPendingAsync(VisitNotificationID id, string officerId)
    {
        var visit = await this._repo.GetByIdAsync(id.AsString());
        if (visit == null)
        {
            throw new BusinessRuleValidationException("Visit notification not found.");
        }

        // Allow resetting from REJECTED or APPROVED status back to PENDING
        if (visit.Status != VisitStatus.REJECTED && visit.Status != VisitStatus.APROVED)
        {
            throw new BusinessRuleValidationException("Only rejected or approved visits can be reset to pending for reconsideration.");
        }

        if (string.IsNullOrWhiteSpace(officerId))
        {
            throw new BusinessRuleValidationException("Officer ID is required for audit logging.");
        }

        visit.ResetToPending(officerId);
        await this._unitOfWork.CommitAsync();

        return MapToDto(visit);
    }

    public async Task<VisitNotificationDto> ScheduleVisitNotificationAsync(VisitNotificationID id)
    {
        var visit = await this._repo.GetByIdAsync(id.AsString());
        if (visit == null)
        {
            throw new BusinessRuleValidationException("Visit notification not found.");
        }

        // Regra de negócio: Só pode agendar se estiver APPROVED
        if (visit.Status != VisitStatus.APROVED)
        {
            throw new BusinessRuleValidationException("Only approved visits can be scheduled.");
        }

        visit.Schedule();
        await this._unitOfWork.CommitAsync();

        return MapToDto(visit);
    }

    public async Task<List<VisitNotificationDto>> SearchVisitNotificationsAsync(VisitStatus? status, DateTime? startDate, DateTime? endDate)
    {
        var allVisits = await this._repo.GetAllAsync();
        
        var filteredVisits = allVisits.AsEnumerable();

        // Filtrar por status
        if (status.HasValue)
        {
            filteredVisits = filteredVisits.Where(v => v.Status == status.Value);
        }

        // Filtrar por data de entrada (ETA) entre startDate e endDate
        if (startDate.HasValue)
        {
            filteredVisits = filteredVisits.Where(v => v.ETA.EntryDate >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            filteredVisits = filteredVisits.Where(v => v.ETA.EntryDate <= endDate.Value);
        }

        List<VisitNotificationDto> results = new List<VisitNotificationDto>();
        foreach (var visit in filteredVisits)
        {
            var dto = MapToDto(visit);
            results.Add(dto);
        }
        
        return results;
    }

    public async Task<List<VisitNotificationDto>> GetMyVisitNotificationsStatusAsync()
    {
        // Obter todas as notificações de visita
        var allVisits = await this._repo.GetAllAsync();
        
        // Mapear para DTOs com informações completas de status, dock assignment e rejection reason
        List<VisitNotificationDto> visitDtos = new List<VisitNotificationDto>();
        foreach (var visit in allVisits)
        {
            var dto = MapToDto(visit);
            visitDtos.Add(dto);
        }
        
        // Ordenar por data de entrada (mais recentes primeiro)
        return visitDtos.OrderByDescending(v => v.EntryDate).ToList();
    }

    // Helper method para mapear entidade para DTO
    private async Task<VisitNotificationDto> MapToDtoAsync(VisitNotification visit)
    {
        CargoManifestDto? cargoManifestDto = null;

        // Buscar VesselRecord para obter nome e detalhes
        string? vesselName = null;
        string? vesselImo = null;
        string? vesselMmsi = null;
        string? dockName = null;
        
        try
        {
            var vessel = await _vesselRecordRepo.GetByIdAsync(visit.VesselRecordId.AsString());
            if (vessel != null)
            {
                vesselName = vessel.VesselName?.NameString;
                vesselImo = vessel.ImoNumber?.Value;
                // MMSI não está no modelo atual, deixar como null
            }
        }
        catch
        {
            // Se falhar ao buscar vessel, continua com valores null
        }

        // Buscar Dock se atribuído
        if (visit.AssignedDockId != null)
        {
            try
            {
                var dock = await _dockRepo.GetByIdAsync(visit.AssignedDockId.AsString());
                if (dock != null)
                {
                    dockName = dock.Name?.NameString;
                }
            }
            catch
            {
                // Se falhar ao buscar dock, continua com null
            }
        }

        // Buscar CargoManifest se existir
        if (visit.CargoManifestId != null)
        {
            var manifest = await _cargoManifestRepo.GetByIdAsync(visit.CargoManifestId.AsString());
            if (manifest != null)
            {
                // Buscar containers associados ao manifest
                var containers = new List<ContainerDto>();
                for (int i = 0; i < manifest.ManifestEntry.ContainerIDs.Count; i++)
                {
                    var containerId = manifest.ManifestEntry.ContainerIDs[i];
                    var container = await _containerRepo.GetByIdAsync(containerId.AsString());
                    
                    if (container != null)
                    {
                        containers.Add(new ContainerDto(
                            container.ISO.ToString(),
                            manifest.ManifestEntry.CargoTypes[i],
                            container.Location.Bay,
                            container.Location.Row,
                            container.Location.Tier
                        ));
                    }
                }

                // Criar CargoManifestDto
                cargoManifestDto = new CargoManifestDto(
                    id: manifest.Id,
                    manifestType: manifest.ManifestType,
                    containers: containers
                );
            }
        }

        // Mapear DecisionLogs
        var decisionLogsDto = visit.DecisionLogs?.Select(log => new DecisionLogDto(
            timestamp: log.Timestamp,
            officerId: log.OfficerId,
            outcome: log.Outcome,
            notes: log.Notes
        )).ToList();

        return new VisitNotificationDto(
            id: visit.Id?.AsString(),
            status: visit.Status.ToString(), // Convert enum to string
            captainName: visit.CrewInfo.CaptainName,
            crewCount: visit.CrewInfo.CrewCount,
            safetyOfficers: visit.CrewInfo.SafetyOfficers.ToList(),
            entryDate: visit.ETA.EntryDate,
            vesselRecordId: visit.VesselRecordId.AsString(),
            volume: visit.Volume?.Value,
            exitDate: visit.ETD?.ExitDate,
            rejectionReason: visit.RejectionReason?.Value,
            cargoManifest: cargoManifestDto,
            assignedDockId: visit.AssignedDockId?.AsString(),
            assignedDockName: dockName,
            decisionLogs: decisionLogsDto,
            vesselName: vesselName,
            vesselImo: vesselImo,
            vesselMmsi: vesselMmsi
        );
    }

    // Versão síncrona para compatibilidade
    private VisitNotificationDto MapToDto(VisitNotification visit)
    {
        return MapToDtoAsync(visit).GetAwaiter().GetResult();
    }
}

