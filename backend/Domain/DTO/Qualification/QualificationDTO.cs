namespace Application.DTO;

using TodoApi.Models.Qualification;

public class QualificationDTO
{
    public string? Id { get; set; }
    public string? Code { get; set; }
    public string? Designation { get; set; }
    public string? Description { get; set; }

    public QualificationDTO() { }

    public QualificationDTO(string id, string code, string designation, string description)
    {
        Id = id;
        Code = code;
        Designation = designation;
        Description = description;
    }

    static public QualificationDTO? ToDTO(Qualification? q)
    {
        if (q == null) return null;
        return new QualificationDTO(
            q.Id?.AsString(), 
            q.QualificationCode.ToString(), 
            q.QualificationDesignation.Designation, 
            q.QualificationDescription.Description
        );
    }

    static public IEnumerable<QualificationDTO> ToDTO(IEnumerable<Qualification> list)
    {
        var res = new List<QualificationDTO>();
        foreach (var q in list)
        {
            var dto = ToDTO(q);
            if (dto != null) res.Add(dto);
        }
        return res;
    }

    static public Qualification? ToDomain(QualificationDTO? dto)
    {
        if (dto == null) return null;
        var code = new QualificationCode(dto.Code ?? string.Empty);
        var designation = new QualificationDesignation(dto.Designation ?? string.Empty);
        var description = new QualificationDescription(dto.Description ?? string.Empty);
        return new Qualification(designation, code, description);
    }

    static public Qualification? UpdateToDomain(Qualification? q, QualificationDTO? dto)
    {
        if (q == null || dto == null) return q;
        q.ChangeQualificationDesignation(new QualificationDesignation(dto.Designation ?? string.Empty));
        q.UpdateQualificationDescription(new QualificationDescription(dto.Description ?? string.Empty));
        return q;
    }
}
