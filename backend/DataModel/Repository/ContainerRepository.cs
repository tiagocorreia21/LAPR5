using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using Domain.Model.Container;

namespace DataModel.Repository;

public class ContainerRepository : BaseRepository<Container, ContainerID>, IContainerRepository
{
    public ContainerRepository(AbsanteeContext context) : base(context.Containers)
    {
    }

    public new async Task<List<Container>> GetAllAsync()
    {
        // Value objects (ISO, CargoType, Location) são carregados automaticamente
        return await this.Objs
            .Include(c => c.ISO)
            .Include(c => c.Location)
            .ToListAsync();
    }

    public async Task<Container?> GetByIdAsync(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
            return null;

        if (!Guid.TryParse(id, out var guid))
            return null;

        var containerId = new ContainerID(guid);

        return await this.Objs
            .Include(c => c.ISO)
            .Include(c => c.Location)
            .FirstOrDefaultAsync(x => containerId.Equals(x.Id));
    }

    public async Task<bool> ExistsByIdAsync(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
            return false;

        if (!Guid.TryParse(id, out var guid))
            return false;

        var containerId = new ContainerID(guid);

        return await this.Objs.AnyAsync(c => containerId.Equals(c.Id));
    }

    public async Task AddAsync(Container container)
    {
        await base.AddAsync(container);
    }

    public void Remove(Container container)
    {
        base.Remove(container);
    }

    public new async Task<Container> GetByIdAsync(ContainerID id)
    {
        return await this.Objs
            .Include(c => c.ISO)
            .Include(c => c.Location)
            .FirstOrDefaultAsync(x => id.Equals(x.Id));
    }

    public new async Task<List<Container>> GetByIdsAsync(List<ContainerID> ids)
    {
        return await this.Objs
            .Include(c => c.ISO)
            .Include(c => c.Location)
            .Where(x => ids.Contains(x.Id))
            .ToListAsync();
    }
}

