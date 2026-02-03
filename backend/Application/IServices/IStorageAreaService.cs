using Domain.DTO.Storage;
using Domain.Model.Storage;

namespace Application.IServices;

public interface IStorageAreaService
{
    Task<List<StorageAreaDto>> GetAllStorageAreasAsync();
    Task<StorageAreaDto?> GetStorageAreaByIdAsync(StorageAreaID id);
    Task<StorageAreaDto> CreateStorageAreaAsync(StorageAreaDto dto);
    Task<StorageAreaDto> UpdateStorageAreaAsync(StorageAreaID id, StorageAreaEditDto dto);
    Task DeleteStorageAreaAsync(StorageAreaDto storageArea);
}

