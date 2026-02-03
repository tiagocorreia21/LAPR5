namespace Domain.IRepository;

using Domain.Model.Dock;

public interface IDockRepository
{
    Task<List<Dock>> GetAllAsync();
    Task<Dock?> GetByIdAsync(string id);
    Task<bool> ExistsByIdAsync(string id);
    Task AddAsync(Dock dock);
    void Remove(Dock dock);
}