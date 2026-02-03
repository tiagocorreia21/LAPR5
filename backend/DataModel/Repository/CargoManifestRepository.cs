using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using Domain.Model.CargoManifest;

namespace DataModel.Repository;

public class CargoManifestRepository : BaseRepository<CargoManifest, CargoManifestID>, ICargoManifestRepository
{
    public CargoManifestRepository(AbsanteeContext context) : base(context.CargoManifests)
    {
    }

    public new async Task<List<CargoManifest>> GetAllAsync()
    {
        // ManifestEntry é owned entity e é carregado automaticamente
        return await this.Objs
            .Include(cm => cm.ManifestEntry)
            .ToListAsync();
    }

    public async Task<CargoManifest?> GetByIdAsync(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
            return null;

        if (!Guid.TryParse(id, out var guid))
            return null;

        var manifestId = new CargoManifestID(guid);

        return await this.Objs
            .Include(cm => cm.ManifestEntry)
            .FirstOrDefaultAsync(x => manifestId.Equals(x.Id));
    }

    public async Task<bool> ExistsByIdAsync(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
            return false;

        if (!Guid.TryParse(id, out var guid))
            return false;

        var manifestId = new CargoManifestID(guid);

        return await this.Objs.AnyAsync(cm => manifestId.Equals(cm.Id));
    }

    public async Task AddAsync(CargoManifest cargoManifest)
    {
        await base.AddAsync(cargoManifest);
    }

    public void Remove(CargoManifest cargoManifest)
    {
        base.Remove(cargoManifest);
    }

    public new async Task<CargoManifest> GetByIdAsync(CargoManifestID id)
    {
        return await this.Objs
            .Include(cm => cm.ManifestEntry)
            .FirstOrDefaultAsync(x => id.Equals(x.Id));
    }

    public new async Task<List<CargoManifest>> GetByIdsAsync(List<CargoManifestID> ids)
    {
        return await this.Objs
            .Include(cm => cm.ManifestEntry)
            .Where(x => ids.Contains(x.Id))
            .ToListAsync();
    }
}

