namespace Domain.IRepository;

using Domain.Model.CargoManifest;

public interface ICargoManifestRepository
{
    Task<List<CargoManifest>> GetAllAsync();
    Task<CargoManifest?> GetByIdAsync(string id);
    Task<bool> ExistsByIdAsync(string id);
    Task AddAsync(CargoManifest cargoManifest);
    void Remove(CargoManifest cargoManifest);
}

