using System.ComponentModel;
using JetBrains.Annotations;
using TodoApi.Models.Staff;

namespace Domain.Tests.Model.StaffMember;

[TestSubject(typeof(FirstName))]
public class FirstNameTest
{
    [Fact]
    [DisplayName("Ensure empty name fails validation")]
    public void Test1()
    {
        Assert.Throws<ArgumentException>(() => 
            new FirstName("")
        );
    }
    
    [Fact]
    [DisplayName("Ensure update with invalid name fails")]
    public void Test2()
    {
        var firstName = new FirstName("John");
        
        Assert.Throws<ArgumentException>(() => 
            firstName.ChangeFirstName("")
        );
    }
}
