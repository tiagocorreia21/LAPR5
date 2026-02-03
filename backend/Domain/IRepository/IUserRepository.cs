using Domain.Model.User;

namespace Domain.IRepository;

public interface IUserRepository
{
    User Add(User user);

    public Task<User> AddAsync(User user);

    Task<IEnumerable<User>> GetAllAsync();

    Task<User> GetByEmailAsync(string email);

    User GetByExternalId(string externalId);

    User UpdateUser(long id, User user);

    public User GetById(long id);

    public bool ExistsById(long id);

    public bool ExistsByEmail(string email);
}