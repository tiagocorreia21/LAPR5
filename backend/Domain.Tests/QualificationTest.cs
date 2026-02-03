namespace Domain.Tests;

using TodoApi.Models.Qualification;
using TodoApi.Models.Shared;

public class QualificationTest
{
    [Fact]
    public void CreateQualification_ValidData_Succeeds()
    {
        var code = new QualificationCode("Q-001");
        var designation = new QualificationDesignation("Driver");
        var description = new QualificationDescription("Able to drive vehicles");

        var q = new Qualification(designation, code, description);

        Assert.Equal("Q-001", q.QualificationCode.Code);
        Assert.Equal("Driver", q.QualificationDesignation.Designation);
        Assert.Equal("Able to drive vehicles", q.QualificationDescription.Description);
    }

    [Fact]
    public void UpdateQualification_DesignationAndDescription_ChangeApplied()
    {
        var q = new Qualification(new QualificationDesignation("Old"), new QualificationCode("Q-10"), new QualificationDescription("Old desc"));

        q.ChangeQualificationDesignation(new QualificationDesignation("New"));
        q.UpdateQualificationDescription(new QualificationDescription("New desc"));

        Assert.Equal("New", q.QualificationDesignation.Designation);
        Assert.Equal("New desc", q.QualificationDescription.Description);
    }

    [Fact]
    public void QualificationCode_EqualityAndHashCode_WorkByValue()
    {
        var code1 = new QualificationCode("Q-42");
        var code2 = new QualificationCode("Q-42");

        Assert.Equal(code1, code2);
        Assert.Equal(code1.GetHashCode(), code2.GetHashCode());

        var q1 = new Qualification(new QualificationDesignation("A"), code1, new QualificationDescription("d"));
        var q2 = new Qualification(new QualificationDesignation("B"), code2, new QualificationDescription("d2"));

        // Codes match, ensure code equality holds - domain-level uniqueness must be enforced by repository
        Assert.Equal(q1.QualificationCode.Code, q2.QualificationCode.Code);
    }

    [Theory]
    [InlineData("", "Driver", "desc")]
    [InlineData("Q-001", "", "desc")]
    public void CreatingQualification_WithInvalidParts_Throws(string code, string designation, string description)
    {
        Assert.Throws<ArgumentException>(() => new Qualification(new QualificationDesignation(designation), new QualificationCode(code), new QualificationDescription(description)));
    }
}
