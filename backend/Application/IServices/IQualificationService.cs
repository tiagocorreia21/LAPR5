using Application.DTO;

namespace Application.IServices;

public interface IQualificationService
{
    Task<IEnumerable<QualificationDTO>> GetAll();
    Task<IEnumerable<QualificationDTO>> Search(string? code = null, string? name = null);
    Task<QualificationDTO?> GetByCode(string code);
    Task<QualificationDTO?> Create(QualificationDTO dto, List<string> errors);
    Task<bool> Update(string code, QualificationDTO dto, List<string> errors);
    Task<bool> PartialUpdate(string code, QualificationDTO dto, List<string> errors);
}
