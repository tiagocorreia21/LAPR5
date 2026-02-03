using System.ComponentModel;
using Domain.Model.StaffMember;
using JetBrains.Annotations;

namespace Domain.Tests.Model.StaffMember;

[TestSubject(typeof(MecanographicNumber))]
public class MecanographicNumberTest
{
    [Fact]
    [DisplayName("Ensure empty mecanographic number fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentException>(() => 
            new MecanographicNumber("")
        );
    }
}
