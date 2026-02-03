using Domain.IRepository;
using Domain.Model.User;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class UserRepository : BaseRepository<User, UserID>, IUserRepository
{
    private readonly AbsanteeContext _dbContext;
    
    public UserRepository(AbsanteeContext context) : base(context)
    {
        _dbContext = context;
    }
    
    public User Add(User user)
    {
        _dbContext.Set<User>().Add(user);
        _dbContext.SaveChanges();
        return user;
    }
    public async Task<IEnumerable<User>> GetAllAsync()
    {
        return await _dbContext.Set<User>().ToListAsync();
    }
    public Task<User> GetByEmailAsync(string email)
    {
        throw new NotImplementedException();
    }
    public User UpdateUser(long id, User user)
    {
        _dbContext.Users.Update(user);
        _dbContext.SaveChanges();
        return user;
    }
    
    public User GetById(long id)
    {
        return _dbContext.Users.FirstOrDefault(u => u.Id == id);
    }

    public bool ExistsById(long id)
    {
        return _dbContext.Users.Any(u => u.Id == id);
    }
    
    public User GetByExternalId(string externalId)
    {
        return _dbContext.Users.FirstOrDefault(u => u.ExternalId == externalId);
    }
    
    public bool ExistsByEmail(string email)
    {
        // Query the database directly using the mapped column name
        // This avoids EF Core translation issues with value objects
        return _dbContext.Users
            .FromSqlRaw("SELECT * FROM Users WHERE Email = {0}", email)
            .Any();
    }
}
