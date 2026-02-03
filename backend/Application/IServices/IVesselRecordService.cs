using Domain.DTO;
using Domain.Model.Vessel;

namespace Application.IServices;

public interface IVesselRecordService
{
    Task<List<VesselRecordDto>> GetAllVesselRecordsAsync();
    Task<VesselRecordDto?> GetVesselRecordByIdAsync(VesselRecordID id);
    Task<VesselRecordDto?> GetVesselRecordByImoNumberAsync(string imoNumber);
    Task<VesselRecordDto> CreateVesselRecordAsync(VesselRecordDto dto);
    Task<VesselRecordDto> UpdateVesselRecordAsync(VesselRecordDto existingVesselRecord, VesselRecordEditDto dto);
    Task DeleteVesselRecordAsync(VesselRecordDto vesselRecord);
    Task<List<VesselRecordDto>> SearchVesselRecordsAsync(string? imoNumber, string? name, string? operatorName);
}