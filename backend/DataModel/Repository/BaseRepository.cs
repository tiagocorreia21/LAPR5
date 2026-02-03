using DDDSample1.Domain.Shared;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;

namespace DataModel.Repository
{

    public class BaseRepository<TEntity,TEntityId> : IRepository<TEntity,TEntityId>
        where TEntity : Entity<TEntityId>
        where TEntityId : EntityId
    {
        protected readonly DbSet<TEntity> Objs;
        protected readonly DbContext _context;

        // Mantém compatibilidade com chamadas existentes que fornecem apenas o DbSet
        public BaseRepository(DbSet<TEntity> objs)
        {
            this.Objs = objs ?? throw new ArgumentNullException(nameof(objs));

            // Tenta recuperar o DbContext a partir do DbSet (EF Core internals)
            if (objs is IInfrastructure<IServiceProvider> infrastructure)
            {
                var current = infrastructure.Instance.GetService<Microsoft.EntityFrameworkCore.Infrastructure.ICurrentDbContext>();
                _context = current?.Context;
            }
        }

        // Construtor alternativo que aceita diretamente o DbContext
        public BaseRepository(DbContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            this.Objs = context.Set<TEntity>();
        }

        public async Task<List<TEntity>> GetAllAsync()
        {
            return await this.Objs.ToListAsync();
        }

        public async Task<TEntity> GetByIdAsync(TEntityId id)
        {
            return await this.Objs
                .Where(x => id.Equals(x.Id)).FirstOrDefaultAsync();
        }

        public async Task<List<TEntity>> GetByIdsAsync(List<TEntityId> ids)
        {
            return await this.Objs
                .Where(x => ids.Contains(x.Id)).ToListAsync();
        }

        // Agora persiste mudanças após adicionar a entidade
        public virtual async Task<TEntity> AddAsync(TEntity obj)
        {
            var ret = await this.Objs.AddAsync(obj);

            if (_context != null)
                await _context.SaveChangesAsync();

            return ret.Entity;
        }

        // Remove e persiste se o contexto estiver disponível
        public virtual void Remove(TEntity obj)
        {
            this.Objs.Remove(obj);

            if (_context != null)
                _context.SaveChanges();
        }
    }
}