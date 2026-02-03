namespace Domain.IRepository;

using Domain.Model.Vessel;

public interface IVesselRecordRepository
{
    Task<List<VesselRecord>> GetAllAsync();
    Task<VesselRecord?> GetByIdAsync(string id);
    Task<VesselRecord?> GetByImoNumberAsync(string imoNumber);
    Task<bool> ExistsByIdAsync(string id);
    Task<bool> ExistsByImoNumberAsync(string imoNumber);
    Task AddAsync(VesselRecord vesselRecord);
    void Remove(VesselRecord vesselRecord);
    Task<List<VesselRecord>> SearchAsync(string? imoNumber, string? name, string? operatorName);
}