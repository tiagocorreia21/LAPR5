using System.ComponentModel;
using Domain.Model.Dock;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Dock;

[TestSubject(typeof(Dockside))]
public class DocksideTest
{

    [Fact]
    [DisplayName("Ensure empty dockside value fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentException>(() => 
            new Dockside("")
        );
    }

    [Fact]
    [DisplayName("Ensure update with empty value fails")]
    public void Test2()
    {
        var dockside = new Dockside("North Dock");
        var result = dockside.Update("");
        Assert.False(result);
    }
    
}
