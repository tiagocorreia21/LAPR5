namespace Application.Services;

using Domain.IRepository;
using Application.DTO;
using TodoApi.Models.Qualification;
using Application.IServices;

public class QualificationService : IQualificationService
{
    private readonly IQualificationRepository _qualificationRepository;

    public QualificationService(IQualificationRepository qualificationRepository)
    {
        _qualificationRepository = qualificationRepository;
    }

    public async Task<IEnumerable<QualificationDTO>> GetAll()
    {
        var list = await _qualificationRepository.GetAllAsync();
        return QualificationDTO.ToDTO(list);
    }

    public async Task<IEnumerable<QualificationDTO>> Search(string? code = null, string? name = null)
    {
        var list = await _qualificationRepository.GetAllAsync();

        // Apply filters
        if (!string.IsNullOrWhiteSpace(code))
        {
            list = list.Where(q => q.QualificationCode.ToString().Contains(code, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(name))
        {
            list = list.Where(q => 
                q.QualificationDesignation?.Designation?.Contains(name, StringComparison.OrdinalIgnoreCase) ?? false
            );
        }

        return QualificationDTO.ToDTO(list);
    }

    public async Task<QualificationDTO?> GetByCode(string code)
    {
        var q = await _qualificationRepository.GetByCodeAsync(code);
        return QualificationDTO.ToDTO(q);
    }

    public async Task<QualificationDTO?> Create(QualificationDTO dto, List<string> errors)
    {
        if (dto?.Code == null)
        {
            errors.Add("Invalid code");
            return null;
        }

        if (await _qualificationRepository.ExistsByCodeAsync(dto.Code))
        {
            errors.Add("Already exists");
            return null;
        }

        var domain = QualificationDTO.ToDomain(dto);
        if (domain == null)
        {
            errors.Add("Invalid payload");
            return null;
        }

        var saved = await _qualificationRepository.AddAsync(domain);
        return QualificationDTO.ToDTO(saved);
    }

    public async Task<bool> Update(string code, QualificationDTO dto, List<string> errors)
    {
        var q = await _qualificationRepository.GetByCodeAsync(code);
        if (q == null)
        {
            errors.Add("Not found");
            return false;
        }

        QualificationDTO.UpdateToDomain(q, dto);
        await _qualificationRepository.UpdateAsync(q, errors);
        return true;
    }

    public async Task<bool> PartialUpdate(string code, QualificationDTO dto, List<string> errors)
    {
        var q = await _qualificationRepository.GetByCodeAsync(code);
        if (q == null)
        {
            errors.Add("Not found");
            return false;
        }

        // Only update fields that are not null/empty in the DTO
        if (!string.IsNullOrWhiteSpace(dto.Designation))
        {
            try
            {
                q.ChangeQualificationDesignation(new QualificationDesignation(dto.Designation));
            }
            catch (Exception ex)
            {
                errors.Add($"Invalid designation: {ex.Message}");
                return false;
            }
        }

        if (!string.IsNullOrWhiteSpace(dto.Description))
        {
            try
            {
                q.UpdateQualificationDescription(new QualificationDescription(dto.Description));
            }
            catch (Exception ex)
            {
                errors.Add($"Invalid description: {ex.Message}");
                return false;
            }
        }

        // Code cannot be changed (AC2 - immutable)
        if (!string.IsNullOrWhiteSpace(dto.Code) && dto.Code != q.QualificationCode.ToString())
        {
            errors.Add("Qualification code is immutable and cannot be changed");
            return false;
        }

        await _qualificationRepository.UpdateAsync(q, errors);
        return true;
    }
}
