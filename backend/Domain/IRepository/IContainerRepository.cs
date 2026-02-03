namespace Domain.IRepository;

using Domain.Model.Container;

public interface IContainerRepository
{
    Task<List<Container>> GetAllAsync();
    Task<Container?> GetByIdAsync(string id);
    Task<bool> ExistsByIdAsync(string id);
    Task AddAsync(Container container);
    void Remove(Container container);
}

