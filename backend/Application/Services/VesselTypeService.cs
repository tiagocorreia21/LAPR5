using DDDSample1.Domain.Shared;
using Domain.IRepository;
using Domain.Model.Vessel;
using Application.IServices;
using Domain.DTO;
using Domain.Model.Shared;
using Domain.Model.VesselType;
using TodoApi.Models.Shared;

namespace Application.Services;

public class VesselTypeService : IVesselTypeService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IVesselTypeRepository _repo;

    public VesselTypeService(IUnitOfWork unitOfWork, IVesselTypeRepository repo)
    {
        this._unitOfWork = unitOfWork;
        this._repo = repo;
    }

    public async Task<List<VesselTypeDto>> GetAllVesselTypesAsync()
    {
        var list = await this._repo.GetAllAsync();
        
        List<VesselTypeDto> vesselTypeDtos = new List<VesselTypeDto>();
        foreach (var vesselType in list)
        {
            var vesselTypeDto = new VesselTypeDto(
                vesselType.Id,
                vesselType.Id.AsString(),
                vesselType.Name.NameString,
                vesselType.Description?.ToString() ?? string.Empty,
                vesselType.Capacity.Value,
                vesselType.Capacity.Category.ToString(),
                vesselType.MaxRows.Value,
                vesselType.MaxBays.Value,
                vesselType.MaxTiers.Value
            );
            vesselTypeDtos.Add(vesselTypeDto);
        }
        
        return vesselTypeDtos;
    }

    public async Task<VesselTypeDto?> GetVesselTypeByIdAsync(VesselTypeID id)
    {
        var vesselType = await this._repo.GetByIdAsync(id.AsString());
        if (vesselType == null) return null;
        
        return new VesselTypeDto(
            vesselType.Id,
            vesselType.Id.AsString(),
            vesselType.Name.NameString,
            vesselType.Description?.ToString() ?? string.Empty,
            vesselType.Capacity.Value,
            vesselType.Capacity.Category.ToString(),
            vesselType.MaxRows.Value,
            vesselType.MaxBays.Value,
            vesselType.MaxTiers.Value
        );
    }

    public async Task<VesselTypeDto?> GetVesselTypeByNameAsync(string name)
    {
        var vesselType = await this._repo.GetByNameAsync(name);
        if (vesselType == null) return null;
        
        return new VesselTypeDto(
            vesselType.Id,
            vesselType.Id.AsString(),
            vesselType.Name.NameString,
            vesselType.Description?.ToString() ?? string.Empty,
            vesselType.Capacity.Value,
            vesselType.Capacity.Category.ToString(),
            vesselType.MaxRows.Value,
            vesselType.MaxBays.Value,
            vesselType.MaxTiers.Value
        );
    }

    public async Task<VesselTypeDto> CreateVesselTypeAsync(VesselTypeDto dto)
    {
        var vesselTypeId = dto.Id ?? new VesselTypeID(Guid.NewGuid());
        
        var existingVesselType = await this._repo.GetByIdAsync(vesselTypeId.AsString());
        if (existingVesselType != null)
        {
            throw new BusinessRuleValidationException("A vessel type with this identifier already exists.");
        }

        var existingByName = await this._repo.GetByNameAsync(dto.Name);
        if (existingByName != null)
        {
            throw new BusinessRuleValidationException("A vessel type with this name already exists.");
        }

        var name = new Name(dto.Name);
        var description = new Description(dto.Description);
        var category = new Category(dto.Category);
        var capacity = new Capacity(dto.CapacityValue, category);
        var maxRows = new MaxRows(dto.MaxRows);
        var maxBays = new MaxBays(dto.MaxBays);
        var maxTiers = new MaxTiers(dto.MaxTiers);

        var vesselType = new VesselType(vesselTypeId, name, description, capacity, maxRows, maxBays, maxTiers);

        await this._repo.AddAsync(vesselType);
        await this._unitOfWork.CommitAsync();

        return new VesselTypeDto(
            vesselType.Id,
            vesselType.Id.AsString(),
            vesselType.Name.NameString,
            vesselType.Description?.ToString() ?? string.Empty,
            vesselType.Capacity.Value,
            vesselType.Capacity.Category.ToString(),
            vesselType.MaxRows.Value,
            vesselType.MaxBays.Value,
            vesselType.MaxTiers.Value
        );
    }

    public async Task<VesselTypeDto> UpdateVesselTypeAsync(VesselTypeDto existingVesselTypeDto, VesselTypeEditDto dto)
    {
        var vesselType = await this._repo.GetByIdAsync(existingVesselTypeDto.UniqueIdentifier);
        if (vesselType == null)
        {
            throw new BusinessRuleValidationException("Vessel type not found.");
        }

        if (!string.IsNullOrWhiteSpace(dto.Name))
        {
            var existingByName = await this._repo.GetByNameAsync(dto.Name);
            if (existingByName != null && existingByName.Id.AsString() != vesselType.Id.AsString())
            {
                throw new BusinessRuleValidationException("A vessel type with this name already exists.");
            }
            vesselType.UpdateName(new Name(dto.Name));
        }

        if (!string.IsNullOrWhiteSpace(dto.Description))
        {
            vesselType.UpdateDescription(new Description(dto.Description));
        }

        if (dto.CapacityValue.HasValue || !string.IsNullOrWhiteSpace(dto.Category))
        {
            var capacityValue = dto.CapacityValue ?? vesselType.Capacity.Value;
            var categoryValue = !string.IsNullOrWhiteSpace(dto.Category) 
                ? new Category(dto.Category) 
                : vesselType.Capacity.Category;
            
            vesselType.UpdateCapacity(new Capacity(capacityValue, categoryValue));
        }

        if (dto.MaxRows.HasValue)
        {
            vesselType.UpdateMaxRows(new MaxRows(dto.MaxRows.Value));
        }

        if (dto.MaxBays.HasValue)
        {
            vesselType.UpdateMaxBays(new MaxBays(dto.MaxBays.Value));
        }

        if (dto.MaxTiers.HasValue)
        {
            vesselType.UpdateMaxTiers(new MaxTiers(dto.MaxTiers.Value));
        }

        await this._unitOfWork.CommitAsync();

        return new VesselTypeDto(
            vesselType.Id,
            vesselType.Id.AsString(),
            vesselType.Name.NameString,
            vesselType.Description?.ToString() ?? string.Empty,
            vesselType.Capacity.Value,
            vesselType.Capacity.Category.ToString(),
            vesselType.MaxRows.Value,
            vesselType.MaxBays.Value,
            vesselType.MaxTiers.Value
        );
    }

    public async Task DeleteVesselTypeAsync(VesselTypeDto vesselTypeDto)
    {
        var vesselType = await this._repo.GetByIdAsync(vesselTypeDto.UniqueIdentifier);
        if (vesselType == null)
        {
            throw new BusinessRuleValidationException("Vessel type not found.");
        }

        this._repo.Remove(vesselType);
        await this._unitOfWork.CommitAsync();
    }

    public async Task<List<VesselTypeDto>> SearchVesselTypesAsync(string? name, string? category)
    {
        var results = await this._repo.SearchAsync(name, category);
        
        List<VesselTypeDto> vesselTypeDtos = new List<VesselTypeDto>();
        foreach (var vesselType in results)
        {
            var vesselTypeDto = new VesselTypeDto(
                vesselType.Id,
                vesselType.Id.AsString(),
                vesselType.Name.NameString,
                vesselType.Description?.ToString() ?? string.Empty,
                vesselType.Capacity.Value,
                vesselType.Capacity.Category.ToString(),
                vesselType.MaxRows.Value,
                vesselType.MaxBays.Value,
                vesselType.MaxTiers.Value
            );
            vesselTypeDtos.Add(vesselTypeDto);
        }
        
        return vesselTypeDtos;
    }
}