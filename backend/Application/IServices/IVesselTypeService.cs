using Domain.DTO;
using Domain.Model.Vessel;

namespace Application.IServices;

public interface IVesselTypeService
{
    Task<List<VesselTypeDto>> GetAllVesselTypesAsync();
    Task<VesselTypeDto?> GetVesselTypeByIdAsync(VesselTypeID id);
    Task<VesselTypeDto?> GetVesselTypeByNameAsync(string name);
    Task<VesselTypeDto> CreateVesselTypeAsync(VesselTypeDto dto);
    Task<VesselTypeDto> UpdateVesselTypeAsync(VesselTypeDto existingVesselType, VesselTypeEditDto dto);
    Task DeleteVesselTypeAsync(VesselTypeDto vesselType);
    Task<List<VesselTypeDto>> SearchVesselTypesAsync(string? name, string? category);
}