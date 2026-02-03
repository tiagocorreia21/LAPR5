using DDDSample1.Domain.Shared;
using Domain.IRepository;
using Domain.Model.Vessel;
using Application.IServices;
using Domain.DTO;
using Domain.Model.Shared;
using TodoApi.Models.Shared;

namespace Application.Services;

public class VesselRecordService : IVesselRecordService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IVesselRecordRepository _repo;
    private readonly IVesselTypeRepository _vesselTypeRepo;

    public VesselRecordService(IUnitOfWork unitOfWork, IVesselRecordRepository repo)
    {
        this._unitOfWork = unitOfWork;
        this._repo = repo;
    }

    public VesselRecordService(IUnitOfWork unitOfWork, IVesselRecordRepository repo, IVesselTypeRepository vesselTypeRepo)
    {
        this._unitOfWork = unitOfWork;
        this._repo = repo;
        this._vesselTypeRepo = vesselTypeRepo;
    }

    public async Task<List<VesselRecordDto>> GetAllVesselRecordsAsync()
    {
        var list = await this._repo.GetAllAsync();
        
        List<VesselRecordDto> vesselRecordDtos = new List<VesselRecordDto>();
        foreach (var vesselRecord in list)
        {
            var vesselRecordDto = new VesselRecordDto(
                vesselRecord.Id,
                vesselRecord.Id.AsString(),
                vesselRecord.ImoNumber.Value,
                vesselRecord.VesselName.NameString,
                vesselRecord.VesselTypeId.AsString(),
                vesselRecord.Operator.Value
            );
            vesselRecordDtos.Add(vesselRecordDto);
        }
        
        return vesselRecordDtos;
    }

    public async Task<VesselRecordDto?> GetVesselRecordByIdAsync(VesselRecordID id)
    {
        var vesselRecord = await this._repo.GetByIdAsync(id.AsString());
        if (vesselRecord == null) return null;
        
        return new VesselRecordDto(
            vesselRecord.Id,
            vesselRecord.Id.AsString(),
            vesselRecord.ImoNumber.Value,
            vesselRecord.VesselName.NameString,
            vesselRecord.VesselTypeId.AsString(),
            vesselRecord.Operator.Value
        );
    }

    public async Task<VesselRecordDto?> GetVesselRecordByImoNumberAsync(string imoNumber)
    {
        var vesselRecord = await this._repo.GetByImoNumberAsync(imoNumber);
        if (vesselRecord == null) return null;
        
        return new VesselRecordDto(
            vesselRecord.Id,
            vesselRecord.Id.AsString(),
            vesselRecord.ImoNumber.Value,
            vesselRecord.VesselName.NameString,
            vesselRecord.VesselTypeId.AsString(),
            vesselRecord.Operator.Value
        );
    }

    public async Task<VesselRecordDto> CreateVesselRecordAsync(VesselRecordDto dto)
    {
        var vesselRecordId = dto.Id ?? new VesselRecordID(Guid.NewGuid());
        
        var existingVesselRecord = await this._repo.GetByIdAsync(vesselRecordId.AsString());
        if (existingVesselRecord != null)
        {
            throw new BusinessRuleValidationException("A vessel record with this identifier already exists.");
        }

        var existingByImo = await this._repo.GetByImoNumberAsync(dto.ImoNumber);
        if (existingByImo != null)
        {
            throw new BusinessRuleValidationException("A vessel record with this IMO number already exists.");
        }

        var imoNumber = new ImoNumber(dto.ImoNumber);
        var vesselName = new Name(dto.VesselName);
        var vesselTypeId = new VesselTypeID(dto.VesselTypeId);
        var operatorValue = new Operator(dto.Operator);

        var vesselType = await _vesselTypeRepo.GetByIdAsync(vesselTypeId.AsString());
        if (vesselType == null)
        {
            throw new BusinessRuleValidationException("Invalid Vessel Type ID.");
        }

        var vesselRecord = new VesselRecord(vesselRecordId, imoNumber, vesselName, vesselTypeId, operatorValue);

        await this._repo.AddAsync(vesselRecord);
        await this._unitOfWork.CommitAsync();

        return new VesselRecordDto(
            vesselRecord.Id,
            vesselRecord.Id.AsString(),
            vesselRecord.ImoNumber.Value,
            vesselRecord.VesselName.NameString,
            vesselRecord.VesselTypeId.AsString(),
            vesselRecord.Operator.Value
        );
    }

    public async Task<VesselRecordDto> UpdateVesselRecordAsync(VesselRecordDto existingVesselRecordDto, VesselRecordEditDto dto)
    {
        var vesselRecord = await this._repo.GetByIdAsync(existingVesselRecordDto.UniqueIdentifier);
        if (vesselRecord == null)
        {
            throw new BusinessRuleValidationException("Vessel record not found.");
        }

        if (!string.IsNullOrWhiteSpace(dto.ImoNumber))
        {
            var existingByImo = await this._repo.GetByImoNumberAsync(dto.ImoNumber);
            if (existingByImo != null && existingByImo.Id.AsString() != vesselRecord.Id.AsString())
            {
                throw new BusinessRuleValidationException("A vessel record with this IMO number already exists.");
            }
            vesselRecord.UpdateImoNumber(new ImoNumber(dto.ImoNumber));
        }

        if (!string.IsNullOrWhiteSpace(dto.VesselName))
        {
            vesselRecord.UpdateVesselName(new Name(dto.VesselName));
        }

        if (!string.IsNullOrWhiteSpace(dto.VesselTypeId))
        {
            vesselRecord.UpdateVesselTypeId(new VesselTypeID(dto.VesselTypeId));
        }

        if (!string.IsNullOrWhiteSpace(dto.Operator))
        {
            vesselRecord.UpdateOperator(new Operator(dto.Operator));
        }

        await this._unitOfWork.CommitAsync();

        return new VesselRecordDto(
            vesselRecord.Id,
            vesselRecord.Id.AsString(),
            vesselRecord.ImoNumber.Value,
            vesselRecord.VesselName.NameString,
            vesselRecord.VesselTypeId.AsString(),
            vesselRecord.Operator.Value
        );
    }

    public async Task DeleteVesselRecordAsync(VesselRecordDto vesselRecordDto)
    {
        var vesselRecord = await this._repo.GetByIdAsync(vesselRecordDto.UniqueIdentifier);
        if (vesselRecord == null)
        {
            throw new BusinessRuleValidationException("Vessel record not found.");
        }

        this._repo.Remove(vesselRecord);
        await this._unitOfWork.CommitAsync();
    }

    public async Task<List<VesselRecordDto>> SearchVesselRecordsAsync(string? imoNumber, string? name, string? operatorName)
    {
        var results = await this._repo.SearchAsync(imoNumber, name, operatorName);
        
        List<VesselRecordDto> vesselRecordDtos = new List<VesselRecordDto>();
        foreach (var vesselRecord in results)
        {
            var vesselRecordDto = new VesselRecordDto(
                vesselRecord.Id,
                vesselRecord.Id.AsString(),
                vesselRecord.ImoNumber.Value,
                vesselRecord.VesselName.NameString,
                vesselRecord.VesselTypeId.AsString(),
                vesselRecord.Operator.Value
            );
            vesselRecordDtos.Add(vesselRecordDto);
        }
        
        return vesselRecordDtos;
    }
}