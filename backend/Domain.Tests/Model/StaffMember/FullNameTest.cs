using System.ComponentModel;
using Domain.Model.StaffMember;
using JetBrains.Annotations;

namespace Domain.Tests.Model.StaffMember;

[TestSubject(typeof(FullName))]
public class FullNameTest
{
    [Fact]
    [DisplayName("Ensure empty full name fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentException>(() => 
            new FullName("")
        );
    }
    
    [Fact]
    [DisplayName("Ensure update with invalid full name fails")]
    public void Test2()
    {
        var fullName = new FullName("John Doe");
        
        Assert.Throws<ArgumentException>(() => 
            fullName.ChangeFullName("   ")
        );
    }
    
}