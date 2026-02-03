namespace Domain.Factory;

using TodoApi.Models.Qualification;

public interface IQualificationFactory
{
    Qualification NewQualification(string code, string designation, string description);
}
