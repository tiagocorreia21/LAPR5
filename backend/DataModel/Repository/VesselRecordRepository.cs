using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using Domain.Model.Vessel;

namespace DataModel.Repository
{
    public class VesselRecordRepository : BaseRepository<VesselRecord, VesselRecordID>, IVesselRecordRepository
    {
        public VesselRecordRepository(AbsanteeContext context) : base(context.VesselRecords)
        {
        }

        public new async Task<List<VesselRecord>> GetAllAsync()
        {
            return await this.Objs.ToListAsync();
        }

        public async Task<VesselRecord?> GetByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return null;

            if (!Guid.TryParse(id, out var guid))
                return null;

            var vesselRecordId = new VesselRecordID(guid);

            return await this.Objs
                .FirstOrDefaultAsync(x => vesselRecordId.Equals(x.Id));
        }

        public async Task<VesselRecord?> GetByImoNumberAsync(string imoNumber)
        {
            if (string.IsNullOrWhiteSpace(imoNumber))
                return null;

            // Use client-side evaluation to avoid EF translation issues with value objects
            var results = await this.Objs.ToListAsync();
            return results.FirstOrDefault(v => v.ImoNumber.Value == imoNumber);
        }

        public async Task<bool> ExistsByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return false;

            if (!Guid.TryParse(id, out var guid))
                return false;

            var vesselRecordId = new VesselRecordID(guid);

            return await this.Objs.AnyAsync(v => vesselRecordId.Equals(v.Id));
        }

        public async Task<bool> ExistsByImoNumberAsync(string imoNumber)
        {
            if (string.IsNullOrWhiteSpace(imoNumber))
                return false;

            // Use client-side evaluation to avoid EF translation issues with value objects
            var results = await this.Objs.ToListAsync();
            return results.Any(v => v.ImoNumber.Value == imoNumber);
        }

        public new async Task AddAsync(VesselRecord vesselRecord)
        {
            await base.AddAsync(vesselRecord);
        }

        public new void Remove(VesselRecord vesselRecord)
        {
            base.Remove(vesselRecord);
        }

        public async Task<List<VesselRecord>> SearchAsync(string? imoNumber, string? name, string? operatorName)
        {
            // Fetch all records and filter on client side to avoid EF translation issues
            var allRecords = await this.Objs.ToListAsync();
            var query = allRecords.AsEnumerable();

            if (!string.IsNullOrWhiteSpace(imoNumber))
            {
                query = query.Where(v => v.ImoNumber.Value.Contains(imoNumber));
            }

            if (!string.IsNullOrWhiteSpace(name))
            {
                query = query.Where(v => v.VesselName.NameString.Contains(name));
            }

            if (!string.IsNullOrWhiteSpace(operatorName))
            {
                query = query.Where(v => v.Operator.Value.Contains(operatorName));
            }

            return query.ToList();
        }

        public new async Task<VesselRecord> GetByIdAsync(VesselRecordID id)
        {
            return await this.Objs
                .FirstOrDefaultAsync(x => id.Equals(x.Id));
        }

        public new async Task<List<VesselRecord>> GetByIdsAsync(List<VesselRecordID> ids)
        {
            return await this.Objs
                .Where(x => ids.Contains(x.Id))
                .ToListAsync();
        }
    }
}