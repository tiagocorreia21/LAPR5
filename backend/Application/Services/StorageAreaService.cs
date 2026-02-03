using DDDSample1.Domain.Shared;
using Domain.IRepository;
using Domain.Model.Storage;
using Application.IServices;
using Domain.DTO.Storage;
using Domain.Model.Shared;
using Domain.Model.Dock;
using TodoApi.Models.Shared;

namespace Application.Services;

public class StorageAreaService : IStorageAreaService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IStorageAreaRepository _repo;

    public StorageAreaService(IUnitOfWork unitOfWork, IStorageAreaRepository repo)
    {
        this._unitOfWork = unitOfWork;
        this._repo = repo;
    }

    public async Task<List<StorageAreaDto>> GetAllStorageAreasAsync()
    {
        var list = await this._repo.GetAllAsync();

        List<StorageAreaDto> storageAreaDtos = new List<StorageAreaDto>();
        foreach (var storageArea in list)
        {
            string name = string.Empty;

            // Extract name based on type
            if (storageArea is Warehouse warehouse)
            {
                name = warehouse.Name.NameString;
            }
            else if (storageArea is Yard yard)
            {
                name = yard.Name.NameString;
            }

            var dto = new StorageAreaDto(
                storageArea.Id,
                storageArea.Type.ToString(),
                name,
                storageArea.Location.LocationString,
                storageArea.MaxCapacity.Capacity,
                storageArea.CurrentOccupancy.Occupancy,
                storageArea.AssignedDocks.Select(d => d.AsString()).ToList(),
                storageArea.DockDistances.Select(dd => new DockDistanceDto(dd.DockId.AsString(), dd.DistanceInMeters)).ToList(),
                storageArea.ServesAllDocks
            );
            storageAreaDtos.Add(dto);
        }

        return storageAreaDtos;
    }

    public async Task<StorageAreaDto?> GetStorageAreaByIdAsync(StorageAreaID id)
    {
        var storageArea = await this._repo.GetByIdAsync(id.AsString());
        if (storageArea == null) return null;

        string name = string.Empty;

        if (storageArea is Warehouse warehouse)
        {
            name = warehouse.Name.NameString;
        }
        else if (storageArea is Yard yard)
        {
            name = yard.Name.NameString;
        }

        return new StorageAreaDto(
            storageArea.Id,
            storageArea.Type.ToString(),
            name,
            storageArea.Location.LocationString,
            storageArea.MaxCapacity.Capacity,
            storageArea.CurrentOccupancy.Occupancy,
            storageArea.AssignedDocks.Select(d => d.AsString()).ToList(),
            storageArea.DockDistances.Select(dd => new DockDistanceDto(dd.DockId.AsString(), dd.DistanceInMeters)).ToList(),
            storageArea.ServesAllDocks
        );
    }

    public async Task<StorageAreaDto> CreateStorageAreaAsync(StorageAreaDto dto)
    {
        // Create or use the provided StorageAreaID
        var storageAreaId = !string.IsNullOrEmpty(dto.Id) ? new StorageAreaID(dto.Id) : new StorageAreaID(Guid.NewGuid());

        // Check if storage area already exists
        var existingStorageArea = await this._repo.GetByIdAsync(storageAreaId.AsString());
        if (existingStorageArea != null)
        {
            throw new BusinessRuleValidationException("A storage area with this identifier already exists.");
        }

        var name = new Name(dto.Name);
        var location = new Location(dto.Location);
        var maxCapacity = new MaxCapacity(dto.MaxCapacity);
        var currentOccupancy = new CurrentOccupancy(dto.CurrentOccupancy);

        // Validate that current occupancy does not exceed max capacity
        if (currentOccupancy.Occupancy > maxCapacity.Capacity)
        {
            throw new BusinessRuleValidationException("Current occupancy cannot exceed maximum capacity.");
        }

        // Convert ServedDockIds from DTO to DockID domain objects
        // If empty/null, it means the storage area serves all docks by default
        List<DockID> assignedDocks = new List<DockID>();
        if (dto.ServedDockIds != null && dto.ServedDockIds.Any())
        {
            foreach (var dockIdString in dto.ServedDockIds)
            {
                if (!string.IsNullOrWhiteSpace(dockIdString))
                {
                    assignedDocks.Add(new DockID(dockIdString));
                }
            }
        }

        StorageArea storageArea;

        // Determine the type and create appropriate instance
        if (dto.Type.Equals("WAREHOUSE", StringComparison.OrdinalIgnoreCase))
        {
            storageArea = new Warehouse(storageAreaId, name, location, maxCapacity, currentOccupancy, assignedDocks);
        }
        else if (dto.Type.Equals("YARD", StringComparison.OrdinalIgnoreCase))
        {
            storageArea = new Yard(storageAreaId, name, location, maxCapacity, currentOccupancy, assignedDocks);
        }
        else
        {
            throw new BusinessRuleValidationException($"Invalid storage type: {dto.Type}. Must be WAREHOUSE or YARD.");
        }

        // Process DockDistances if provided (complementary information for logistics planning)
        if (dto.DockDistances != null && dto.DockDistances.Any())
        {
            foreach (var distanceDto in dto.DockDistances)
            {
                if (!string.IsNullOrWhiteSpace(distanceDto.DockId))
                {
                    var dockId = new DockID(distanceDto.DockId);
                    var dockDistance = new DockDistance(dockId, distanceDto.DistanceInMeters);
                    storageArea.AddDockDistance(dockDistance);
                }
            }
        }

        await this._repo.AddAsync(storageArea);
        await this._unitOfWork.CommitAsync();

        return new StorageAreaDto(
            storageArea.Id,
            storageArea.Type.ToString(),
            name.NameString,
            storageArea.Location.LocationString,
            storageArea.MaxCapacity.Capacity,
            storageArea.CurrentOccupancy.Occupancy,
            storageArea.AssignedDocks.Select(d => d.AsString()).ToList(),
            storageArea.DockDistances.Select(dd => new DockDistanceDto(dd.DockId.AsString(), dd.DistanceInMeters)).ToList(),
            storageArea.ServesAllDocks
        );
    }

    public async Task<StorageAreaDto> UpdateStorageAreaAsync(StorageAreaID id,
        StorageAreaEditDto dto)
    {
        var storageArea = await this._repo.GetByIdAsync(id.AsString());
        if (storageArea == null)
        {
            throw new BusinessRuleValidationException("Storage area not found.");
        }

        // Update only the fields that are provided
        if (!string.IsNullOrWhiteSpace(dto.Name))
        {
            var newName = new Name(dto.Name);

            if (storageArea is Warehouse warehouse)
            {
                warehouse.UpdateName(newName);
            }
            else if (storageArea is Yard yard)
            {
                yard.UpdateName(newName);
            }
        }

        if (!string.IsNullOrWhiteSpace(dto.Location))
        {
            storageArea.UpdateLocation(new Location(dto.Location));
        }

        if (dto.MaxCapacity.HasValue)
        {
            storageArea.UpdateMaxCapacity(new MaxCapacity(dto.MaxCapacity.Value));
        }

        if (dto.CurrentOccupancy.HasValue)
        {
            var newOccupancy = new CurrentOccupancy(dto.CurrentOccupancy.Value);

            // Validate that current occupancy does not exceed max capacity
            if (newOccupancy.Occupancy > storageArea.MaxCapacity.Capacity)
            {
                throw new BusinessRuleValidationException("Current occupancy cannot exceed maximum capacity.");
            }

            storageArea.UpdateOccupancy(newOccupancy);
        }

        // Update ServedDockIds if provided
        if (dto.ServedDockIds != null)
        {
            List<DockID> newAssignedDocks = new List<DockID>();
            foreach (var dockIdString in dto.ServedDockIds)
            {
                if (!string.IsNullOrWhiteSpace(dockIdString))
                {
                    newAssignedDocks.Add(new DockID(dockIdString));
                }
            }
            storageArea.SetAssignedDocks(newAssignedDocks);
        }

        // Update DockDistances if provided
        if (dto.DockDistances != null)
        {
            List<DockDistance> newDockDistances = new List<DockDistance>();
            foreach (var distanceDto in dto.DockDistances)
            {
                if (!string.IsNullOrWhiteSpace(distanceDto.DockId))
                {
                    var dockId = new DockID(distanceDto.DockId);
                    newDockDistances.Add(new DockDistance(dockId, distanceDto.DistanceInMeters));
                }
            }
            storageArea.SetDockDistances(newDockDistances);
        }

        await this._unitOfWork.CommitAsync();

        string name = string.Empty;
        if (storageArea is Warehouse wh)
        {
            name = wh.Name.NameString;
        }
        else if (storageArea is Yard yd)
        {
            name = yd.Name.NameString;
        }

        return new StorageAreaDto(
            storageArea.Id,
            storageArea.Type.ToString(),
            name,
            storageArea.Location.LocationString,
            storageArea.MaxCapacity.Capacity,
            storageArea.CurrentOccupancy.Occupancy,
            storageArea.AssignedDocks.Select(d => d.AsString()).ToList(),
            storageArea.DockDistances.Select(dd => new DockDistanceDto(dd.DockId.AsString(), dd.DistanceInMeters)).ToList(),
            storageArea.ServesAllDocks
        );
    }

    public async Task DeleteStorageAreaAsync(StorageAreaDto storageAreaDto)
    {
        var storageArea = await this._repo.GetByIdAsync(storageAreaDto.Id);

        if (storageArea == null)
            throw new BusinessRuleValidationException("Storage area not found.");

        this._repo.Remove(storageArea);
        await this._unitOfWork.CommitAsync();
    }
}

