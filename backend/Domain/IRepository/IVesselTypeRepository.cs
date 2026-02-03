namespace Domain.IRepository;

using Domain.Model.Vessel;

public interface IVesselTypeRepository
{
    Task<List<VesselType>> GetAllAsync();
    Task<VesselType?> GetByIdAsync(string id);
    Task<VesselType?> GetByNameAsync(string name);
    Task<bool> ExistsByIdAsync(string id);
    Task<bool> ExistsByNameAsync(string name);
    Task AddAsync(VesselType vesselType);
    void Remove(VesselType vesselType);
    Task<List<VesselType>> SearchAsync(string? name, string? category);
}