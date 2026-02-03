using System.Collections.Generic;
using System.Threading.Tasks;
using TodoApi.Models.FisicalResources;

namespace Domain.IRepository;

public interface IResourceRepository
{
    Task<List<Resource>> GetAllAsync();
    Task<Resource?> GetByIdAsync(string id);
    Task<bool> ExistsByIdAsync(string id);
    Task AddAsync(Resource resource);
    void Remove(Resource resource);

    Task<Resource?> GetByIdAsync(ResourceID id);
    Task<List<Resource>> GetByIdsAsync(List<ResourceID> ids);
    Task<IEnumerable<Resource>> GetAvailableResourcesAsync();
    Task<IEnumerable<Resource>> GetByResourceTypeAsync(ResourceType resourceType);
}