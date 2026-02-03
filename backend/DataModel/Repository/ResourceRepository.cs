using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using TodoApi.Models.FisicalResources;

namespace DataModel.Repository
{
    public class ResourceRepository : BaseRepository<Resource, ResourceID>, IResourceRepository
    {
        public ResourceRepository(AbsanteeContext context) : base(context.Resources)
        {
        }

        public new async Task<List<Resource>> GetAllAsync()
        {
            // Value objects (Status, Type, ConfigTime, OperationalCapacity) are loaded automatically
            // as they are mapped as columns using HasConversion.
            // Qualifications and OperationalWindow are in separate tables, so we need Include.
            return await this.Objs
                .Include(r => r.Qualifications)
                .Include(r => r.OperationalWindow)
                .ToListAsync();
        }

        public async Task<Resource?> GetByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return null;

            if (!Guid.TryParse(id, out var guid))
                return null;

            var resourceId = new ResourceID(guid.ToString());

            // Qualifications and OperationalWindow are in separate tables - need Include
            return await this.Objs
                .Include(r => r.Qualifications)
                .Include(r => r.OperationalWindow)
                .FirstOrDefaultAsync(x => resourceId.Equals(x.Id));
        }

        public async Task<bool> ExistsByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return false;

            if (!Guid.TryParse(id, out var guid))
                return false;

            var resourceId = new ResourceID(guid.ToString());

            return await this.Objs.AnyAsync(r => resourceId.Equals(r.Id));
        }

        public async Task AddAsync(Resource resource)
        {
            // Logica do AddAsync do BaseRepository (já faz o SaveChanges)
            await base.AddAsync(resource);
        }

        public void Remove(Resource resource)
        {
            base.Remove(resource);
        }

        public new async Task<Resource?> GetByIdAsync(ResourceID id)
        {
            return await this.Objs
                .Include(r => r.Qualifications)
                .Include(r => r.OperationalWindow)
                .FirstOrDefaultAsync(x => id.Equals(x.Id));
        }

        public new async Task<List<Resource>> GetByIdsAsync(List<ResourceID> ids)
        {
            return await this.Objs
                .Include(r => r.Qualifications)
                .Include(r => r.OperationalWindow)
                .Where(x => ids.Contains(x.Id))
                .ToListAsync();
        }

        public async Task<IEnumerable<Resource>> GetAvailableResourcesAsync()
        {
            return await this.Objs
                .Include(r => r.Qualifications)
                .Include(r => r.OperationalWindow)
                .Where(r => r.Status == ResourceStatus.AVAILABLE)
                .ToListAsync();
        }

        public async Task<IEnumerable<Resource>> GetByResourceTypeAsync(ResourceType resourceType)
        {
            return await this.Objs
                .Include(r => r.Qualifications)
                .Include(r => r.OperationalWindow)
                .Where(r => r.Type == resourceType)
                .ToListAsync();
        }
    }
}