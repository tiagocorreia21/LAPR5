using Microsoft.EntityFrameworkCore;
using Domain.Model.Storage;
using Domain.IRepository;

namespace DataModel.Repository
{
    public class StorageAreaRepository : BaseRepository<StorageArea, StorageAreaID>, IStorageAreaRepository
    {
        public StorageAreaRepository(AbsanteeContext context) : base(context.StorageAreas)
        {
        }

        public new async Task<List<StorageArea>> GetAllAsync()
        {
            // Value objects (StorageType, Location, MaxCapacity, CurrentOccupancy) are loaded automatically
            // as they are mapped as columns using HasConversion.
            return await this.Objs.ToListAsync();
        }

        public async Task<StorageArea?> GetByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return null;

            if (!Guid.TryParse(id, out var guid))
                return null;

            var storageAreaId = new StorageAreaID(guid);

            // Value objects are loaded automatically - no need for Include
            return await this.Objs
                .FirstOrDefaultAsync(x => storageAreaId.Equals(x.Id));
        }

        public async Task<bool> ExistsByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return false;

            if (!Guid.TryParse(id, out var guid))
                return false;

            var storageAreaId = new StorageAreaID(guid);

            return await this.Objs.AnyAsync(s => storageAreaId.Equals(s.Id));
        }

        public new async Task AddAsync(StorageArea storageArea)
        {
            await this.Objs.AddAsync(storageArea);
        }

        public new void Remove(StorageArea storageArea)
        {
            this.Objs.Remove(storageArea);
        }
    }
}

