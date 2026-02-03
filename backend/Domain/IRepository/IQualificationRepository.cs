namespace Domain.IRepository;

using TodoApi.Models.Qualification;

public interface IQualificationRepository
{
    Task<IEnumerable<Qualification>> GetAllAsync();
    Task<Qualification?> GetByIdAsync(string id);
    Task<Qualification?> GetByCodeAsync(string code);
    Task<bool> ExistsByCodeAsync(string code);
    Task<Qualification> AddAsync(Qualification qualification);
    Task<Qualification> UpdateAsync(Qualification qualification, List<string> errorMessages);
}
