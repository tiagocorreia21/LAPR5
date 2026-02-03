using DDDSample1.Domain.Shared;
using Domain.IRepository;
using Domain.Model.Dock;
using Application.IServices;
using Domain.DTO.Dock;
using Domain.Model.Shared;
using Domain.Model.Storage;
using Domain.Model.Vessel;
using TodoApi.Models.Shared;
using TodoApi.Models.FisicalResources;

namespace Application.Services;

public class DockService : IDockService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IDockRepository _repo;
    private readonly IVesselTypeRepository _vesselTypeRepo;
    private readonly IResourceRepository _resourceRepo;

    public DockService(IUnitOfWork unitOfWork, IDockRepository repo, IVesselTypeRepository vesselTypeRepo, IResourceRepository resourceRepo)
    {
        this._unitOfWork = unitOfWork;
        this._repo = repo;
        this._vesselTypeRepo = vesselTypeRepo;
        this._resourceRepo = resourceRepo;
    }

    public async Task<List<DockDto>> GetAllDocksAsync()
    {
        var list = await this._repo.GetAllAsync();

        List<DockDto> dockDtos = new List<DockDto>();
        foreach (var dock in list)
        {
            var dockDto = new DockDto(
                dock.Id,
                dock.Name.NameString,
                dock.Dockside.Value,
                dock.Location.BayNumber,
                dock.Length.Value,
                dock.Depth.Value,
                dock.MaxTEU.Value,
                dock.MaxDraft.Value,
                dock.Status,
                dock.ResourceIds.ToList(),
                dock.AllowedVesselTypeIds.ToList(),
                dock.StorageAreaIds.ToList()
            );
            dockDtos.Add(dockDto);
        }

        return dockDtos;
    }

    public async Task<DockDto?> GetDockByIdAsync(DockID id)
    {
        var dock = await this._repo.GetByIdAsync(id.AsString());
        if (dock == null) return null;

        return new DockDto(
            dock.Id,
            dock.Name.NameString,
            dock.Dockside.Value,
            dock.Location.BayNumber,
            dock.Length.Value,
            dock.Depth.Value,
            dock.MaxTEU.Value,
            dock.MaxDraft.Value,
            dock.Status,
            dock.ResourceIds.ToList(),
            dock.AllowedVesselTypeIds.ToList(),
            dock.StorageAreaIds.ToList()
        );
    }

    public async Task<DockDto> CreateDockAsync(DockDto dto)
    {
        // Create or use the provided DockID
        var dockId = !string.IsNullOrEmpty(dto.Id) ? new DockID(dto.Id) : new DockID(Guid.NewGuid());

        // Check if dock already exists
        var existingDock = await this._repo.GetByIdAsync(dockId.AsString());
        if (existingDock != null)
        {
            throw new BusinessRuleValidationException("A dock with this identifier already exists.");
        }

        var name = new Name(dto.Name);
        var dockside = new Dockside(dto.Dockside);
        var location = new DockLocation(dto.Location);
        var length = new DockLength(dto.Length);
        var depth = new DockDepth(dto.Depth);
        var maxTeu = new MaxTEU(dto.MaxTeu);
        var maxDraft = new MaxDraftMeters(dto.MaxDraft);

        // Validate and convert resource IDs from strings to ResourceID objects
        List<ResourceID> resourceIds = new List<ResourceID>();
        if (dto.ResourceIds != null && dto.ResourceIds.Any())
        {
            foreach (var resourceIdString in dto.ResourceIds)
            {
                var resourceExists = await this._resourceRepo.ExistsByIdAsync(resourceIdString);
                if (!resourceExists)
                {
                    throw new BusinessRuleValidationException(
                        $"Resource with ID '{resourceIdString}' does not exist.");
                }

                resourceIds.Add(new ResourceID(resourceIdString));
            }

            // Load Resource objects and enforce max 5 STS_CRANE at service layer
            var resources = await this._resourceRepo.GetByIdsAsync(resourceIds);
            var stscraneCount = resources.Count(r => r.Type == ResourceType.STS_CRANE);
            if (stscraneCount > 5)
            {
                throw new BusinessRuleValidationException("A dock can have at most 5 STS_CRANE resources.");
            }
        }

        // Validate and convert vessel type IDs from strings to VesselTypeID objects
        List<VesselTypeID> allowedVesselTypeIds = new List<VesselTypeID>();
        if (dto.AllowedVesselTypeIds != null && dto.AllowedVesselTypeIds.Any())
        {
            foreach (var vesselTypeIdString in dto.AllowedVesselTypeIds)
            {
                var vesselTypeExists = await this._vesselTypeRepo.ExistsByIdAsync(vesselTypeIdString);
                if (!vesselTypeExists)
                {
                    throw new BusinessRuleValidationException(
                        $"Vessel type with ID '{vesselTypeIdString}' does not exist.");
                }

                allowedVesselTypeIds.Add(new VesselTypeID(vesselTypeIdString));
            }
        }

        var dock = new Dock(dockId, name, dockside, location, length, depth, maxTeu, maxDraft, resourceIds, allowedVesselTypeIds);

        // Set resources on the aggregate (service already validated STS_CRANE limit)
        if (resourceIds.Any())
        {
            dock.SetResources(resourceIds);
        }

        await this._repo.AddAsync(dock);
        await this._unitOfWork.CommitAsync();

        return new DockDto(
            dock.Id,
            dock.Name.NameString,
            dock.Dockside.Value,
            dock.Location.BayNumber,
            dock.Length.Value,
            dock.Depth.Value,
            dock.MaxTEU.Value,
            dock.MaxDraft.Value,
            dock.Status,
            dock.ResourceIds.ToList(),
            dock.AllowedVesselTypeIds.ToList(),
            dock.StorageAreaIds.ToList()
        );
    }

    public async Task<DockDto> UpdateDockAsync(DockDto existingDockDto, DockEditDto dto)
    {
        var dock = await this._repo.GetByIdAsync(existingDockDto.Id);
        if (dock == null)
        {
            throw new BusinessRuleValidationException("Dock not found.");
        }

        // Update only the fields that are provided
        if (!string.IsNullOrWhiteSpace(dto.Name))
        {
            dock.UpdateName(new Name(dto.Name));
        }

        if (!string.IsNullOrWhiteSpace(dto.Dockside))
        {
            dock.UpdateDockside(new Dockside(dto.Dockside));
        }

        if (dto.Location.HasValue)
        {
            dock.UpdateLocation(new DockLocation(dto.Location.Value));
        }

        if (dto.Length.HasValue)
        {
            dock.UpdateLength(new DockLength(dto.Length.Value));
        }

        if (dto.Depth.HasValue)
        {
            dock.UpdateDepth(new DockDepth(dto.Depth.Value));
        }

        if (dto.MaxTeu.HasValue)
        {
            dock.UpdateMaxTEU(new MaxTEU(dto.MaxTeu.Value));
        }

        if (dto.MaxDraft.HasValue)
        {
            dock.UpdateMaxDraft(new MaxDraftMeters(dto.MaxDraft.Value));
        }

        if (dto.Status.HasValue)
        {
            dock.UpdateStatus(dto.Status.Value);
        }

        // Update resources if provided
        if (dto.ResourceIds != null)
        {
            List<ResourceID> resourceIds = new List<ResourceID>();
            foreach (var resourceIdString in dto.ResourceIds)
            {
                var resourceExists = await this._resourceRepo.ExistsByIdAsync(resourceIdString);
                if (!resourceExists)
                {
                    throw new BusinessRuleValidationException(
                        $"Resource with ID '{resourceIdString}' does not exist.");
                }

                resourceIds.Add(new ResourceID(resourceIdString));
            }

            // Load Resource objects and enforce max 5 STS_CRANE at service layer
            var resources = await this._resourceRepo.GetByIdsAsync(resourceIds);
            var stscraneCount = resources.Count(r => r.Type == ResourceType.STS_CRANE);
            if (stscraneCount > 5)
            {
                throw new BusinessRuleValidationException("A dock can have at most 5 STS_CRANE resources.");
            }

            dock.SetResources(resourceIds);
        }

        // Update allowed vessel types if provided
        if (dto.AllowedVesselTypeIds != null)
        {
            List<VesselTypeID> allowedVesselTypeIds = new List<VesselTypeID>();
            foreach (var vesselTypeId in dto.AllowedVesselTypeIds)
            {
                var vesselTypeExists = await this._vesselTypeRepo.ExistsByIdAsync(vesselTypeId.AsString());
                if (!vesselTypeExists)
                {
                    throw new BusinessRuleValidationException(
                        $"Vessel type with ID '{vesselTypeId.AsString()}' does not exist.");
                }

                allowedVesselTypeIds.Add(vesselTypeId);
            }

            dock.SetAllowedVesselTypes(allowedVesselTypeIds);
        }

        // Update storage areas if provided
        if (dto.StorageAreaIds != null)
        {
            List<StorageAreaID> storageAreaIds = new List<StorageAreaID>();
            foreach (var storageAreaIdString in dto.StorageAreaIds)
            {
                // Note: We're not validating if storage areas exist to avoid circular dependency
                // The storage area service will handle the relationship from its side
                storageAreaIds.Add(new StorageAreaID(storageAreaIdString));
            }

            dock.SetStorageAreas(storageAreaIds);
        }

        await this._unitOfWork.CommitAsync();

        return new DockDto(
            dock.Id,
            dock.Name.NameString,
            dock.Dockside.Value,
            dock.Location.BayNumber,
            dock.Length.Value,
            dock.Depth.Value,
            dock.MaxTEU.Value,
            dock.MaxDraft.Value,
            dock.Status,
            dock.ResourceIds.ToList(),
            dock.AllowedVesselTypeIds.ToList(),
            dock.StorageAreaIds.ToList()
        );
    }

    public async Task DeleteDockAsync(DockDto dockDto)
    {
        var dock = await this._repo.GetByIdAsync(dockDto.Id);
        if (dock == null)
        {
            throw new BusinessRuleValidationException("Dock not found.");
        }

        if (dock.Status == DockStatus.OCCUPIED)
        {
            throw new BusinessRuleValidationException("It is not possible to delete an occupied dock.");
        }

        this._repo.Remove(dock);
        await this._unitOfWork.CommitAsync();
    }

    public async Task<List<DockDto>> SearchDocksAsync(string? name, string? vesselType, string? location)
    {
        var allDocks = await this._repo.GetAllAsync();

        // Filter the docks based on search parameters
        var filteredDocks = allDocks.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(name))
        {
            filteredDocks = filteredDocks.Where(d =>
                d.Name.NameString.Contains(name, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(location))
        {
            filteredDocks = filteredDocks.Where(d =>
                d.Location.BayNumber.ToString().Contains(location) ||
                d.Dockside.Value.Contains(location, StringComparison.OrdinalIgnoreCase));
        }

        // Filter by vessel type - check if the dock allows the specified vessel type
        // Accepts both ID (GUID) and name (string)
        if (!string.IsNullOrWhiteSpace(vesselType))
        {
            // Try to parse as GUID - if successful, filter by ID
            if (Guid.TryParse(vesselType, out _))
            {
                filteredDocks = filteredDocks.Where(d =>
                    d.AllowedVesselTypeIds.Any(vtId =>
                        vtId.AsString().Equals(vesselType, StringComparison.OrdinalIgnoreCase)));
            }
            else
            {
                //  filter by vessel type name
                var allVesselTypes = await this._vesselTypeRepo.GetAllAsync();
                var matchingIds = allVesselTypes
                    .Where(vt => vt.Name != null && vt.Name.NameString.Contains(vesselType, StringComparison.OrdinalIgnoreCase))
                    .Select(vt => vt.Id.AsString())
                    .ToHashSet(StringComparer.OrdinalIgnoreCase);

                filteredDocks = filteredDocks.Where(d =>
                    d.AllowedVesselTypeIds.Any(vtId => matchingIds.Contains(vtId.AsString())));
            }
        }

        List<DockDto> results = new List<DockDto>();
        foreach (var dock in filteredDocks)
        {
            var dockDto = new DockDto(
                dock.Id,
                dock.Name.NameString,
                dock.Dockside.Value,
                dock.Location.BayNumber,
                dock.Length.Value,
                dock.Depth.Value,
                dock.MaxTEU.Value,
                dock.MaxDraft.Value,
                dock.Status,
                dock.ResourceIds.ToList(),
                dock.AllowedVesselTypeIds.ToList(),
                dock.StorageAreaIds.ToList()
            );
            results.Add(dockDto);
        }

        return results;
    }
}
