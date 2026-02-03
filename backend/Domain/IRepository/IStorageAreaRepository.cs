namespace Domain.IRepository;

using Domain.Model.Storage;

public interface IStorageAreaRepository
{
    Task<List<StorageArea>> GetAllAsync();
    Task<StorageArea?> GetByIdAsync(string id);
    Task<bool> ExistsByIdAsync(string id);
    Task AddAsync(StorageArea storageArea);
    void Remove(StorageArea storageArea);
}

