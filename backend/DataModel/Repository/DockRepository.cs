﻿using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using Domain.Model.Dock;

namespace DataModel.Repository
{
    public class DockRepository : BaseRepository<Dock, DockID>, IDockRepository
    {
        public DockRepository(AbsanteeContext context) : base(context.Docks)
        {
        }

        public new async Task<List<Dock>> GetAllAsync()
        {
            // Value objects (Dockside, Location, MaxTEU, MaxDraft) are loaded automatically
            // as they are mapped as columns using HasConversion.
            // ResourceIds and AllowedVesselTypeIds are owned collections loaded automatically.
            return await this.Objs.ToListAsync();
        }

        public async Task<Dock?> GetByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return null;

            if (!Guid.TryParse(id, out var guid))
                return null;

            var dockId = new DockID(guid);

            // Value objects are loaded automatically - no need for Include
            return await this.Objs
                .FirstOrDefaultAsync(x => dockId.Equals(x.Id));
        }

        public async Task<bool> ExistsByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
                return false;

            if (!Guid.TryParse(id, out var guid))
                return false;

            var dockId = new DockID(guid);

            return await this.Objs.AnyAsync(d => dockId.Equals(d.Id));
        }

        public async Task AddAsync(Dock dock)
        {
            //Logica do AddAsync do BaseRepository (já faz o SaveChanges)
            await base.AddAsync(dock);
        }

        public void Remove(Dock dock)
        {
            base.Remove(dock);
        }

        public new async Task<Dock> GetByIdAsync(DockID id)
        {
            // Value objects are loaded automatically - no need for Include
            return await this.Objs
                .FirstOrDefaultAsync(x => id.Equals(x.Id));
        }

        public new async Task<List<Dock>> GetByIdsAsync(List<DockID> ids)
        {
            // Value objects are loaded automatically - no need for Include
            return await this.Objs
                .Where(x => ids.Contains(x.Id))
                .ToListAsync();
        }

        public async Task<IEnumerable<Dock>> GetAvailableDocksAsync()
        {
            // Value objects are loaded automatically - no need for Include
            return await this.Objs
                .Where(d => d.Status == DockStatus.AVAILABLE)
                .ToListAsync();
        }

        public async Task<IEnumerable<Dock>> GetByDocksideAsync(DockID docksideId)
        {
            // Value objects are loaded automatically - no need for Include
            return await this.Objs
                .Where(d => d.Dockside.Value.Equals(docksideId))
                .ToListAsync();
        }

        public async Task<Dock> GetByNameAsync(string name)
        {
            // Load all and filter in memory to avoid EF translation issues
            var all = await this.Objs.AsNoTracking().ToListAsync();
            return all.FirstOrDefault(d => d.Name.NameString.Equals(name, StringComparison.OrdinalIgnoreCase));
        }
    }
}