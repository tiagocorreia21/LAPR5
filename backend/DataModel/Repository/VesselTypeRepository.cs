using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using Domain.Model.Vessel;

namespace DataModel.Repository
{
    public class VesselTypeRepository : BaseRepository<VesselType, VesselTypeID>, IVesselTypeRepository
    {
        public VesselTypeRepository(AbsanteeContext context) : base(context.VesselTypes)
        {
        }

        public new async Task<List<VesselType>> GetAllAsync()
        {
            return await this.Objs.ToListAsync();
        }

        public async Task<VesselType?> GetByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return null;

            if (!Guid.TryParse(id, out var guid))
                return null;

            var vesselTypeId = new VesselTypeID(guid);

            return await this.Objs
                .FirstOrDefaultAsync(x => vesselTypeId.Equals(x.Id));
        }

        public async Task<VesselType?> GetByNameAsync(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                return null;

            var all = await this.Objs.AsNoTracking().ToListAsync();
            return all.FirstOrDefault(v => v.Name.NameString.Equals(name, StringComparison.OrdinalIgnoreCase));
        }

        public async Task<bool> ExistsByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return false;

            if (!Guid.TryParse(id, out var guid))
                return false;

            var vesselTypeId = new VesselTypeID(guid);

            return await this.Objs.AnyAsync(v => vesselTypeId.Equals(v.Id));
        }

        public async Task<bool> ExistsByNameAsync(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                return false;

            var all = await this.Objs.AsNoTracking().ToListAsync();
            return all.Any(v => v.Name.NameString.Equals(name, StringComparison.OrdinalIgnoreCase));
        }

        public async Task AddAsync(VesselType vesselType)
        {
            await base.AddAsync(vesselType);
        }

        public void Remove(VesselType vesselType)
        {
            base.Remove(vesselType);
        }

        public async Task<List<VesselType>> SearchAsync(string? name, string? category)
        {
            // Load all data first to avoid EF translation issues with value objects
            var all = await this.Objs.AsNoTracking().ToListAsync();
            var results = all.AsEnumerable();

            if (!string.IsNullOrWhiteSpace(name))
            {
                results = results.Where(v => v.Name.NameString.Contains(name, StringComparison.OrdinalIgnoreCase));
            }

            if (!string.IsNullOrWhiteSpace(category))
            {
                results = results.Where(v => v.Capacity.Category.Value.ToString().Equals(category, StringComparison.OrdinalIgnoreCase));
            }

            return results.ToList();
        }

        public new async Task<VesselType> GetByIdAsync(VesselTypeID id)
        {
            return await this.Objs
                .FirstOrDefaultAsync(x => id.Equals(x.Id));
        }

        public new async Task<List<VesselType>> GetByIdsAsync(List<VesselTypeID> ids)
        {
            return await this.Objs
                .Where(x => ids.Contains(x.Id))
                .ToListAsync();
        }
    }
}