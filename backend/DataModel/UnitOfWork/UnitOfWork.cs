using System;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DataModel;

namespace DataModel.UnitOfWork
{
    // Simple UnitOfWork implementation that delegates commit to the EF DbContext
    public class UnitOfWork : IUnitOfWork
    {
        private readonly AbsanteeContext _context;

        public UnitOfWork(AbsanteeContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public Task<int> CommitAsync()
        {
            return _context.SaveChangesAsync();
        }
    }
}
