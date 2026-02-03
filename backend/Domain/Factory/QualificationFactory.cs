namespace Domain.Factory;

using TodoApi.Models.Qualification;

public class QualificationFactory : IQualificationFactory
{
    public Qualification NewQualification(string code, string designation, string description)
    {
        var qualCode = new QualificationCode(code);
        var qualDesignation = new QualificationDesignation(designation);
        var qualDescription = new QualificationDescription(description);
        return new Qualification(qualDesignation, qualCode, qualDescription);
    }
}
