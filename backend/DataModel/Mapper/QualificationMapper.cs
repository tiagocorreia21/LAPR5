namespace DataModel.Mapper;

using TodoApi.Models.Qualification;
using DataModel.Model;

public class QualificationMapper
{
    public QualificationMapper() { }

    public Qualification ToDomain(QualificationDataModel dm)
    {
        var code = new QualificationCode(dm.Code);
        var designation = new QualificationDesignation(dm.Designation);
        var description = new QualificationDescription(dm.Description);
        var q = new Qualification(designation, code, description);
        return q;
    }

    public QualificationDataModel ToDataModel(Qualification q)
    {
        return new QualificationDataModel
        {
            Code = q.QualificationCode.Code,
            Designation = q.QualificationDesignation.Designation,
            Description = q.QualificationDescription.Description
        };
    }
}
