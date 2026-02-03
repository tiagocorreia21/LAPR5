using System.ComponentModel;
using Domain.Model.Dock;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Dock;

[TestSubject(typeof(DockLocation))]
public class DockLocationTest
{
    [Fact]
    [DisplayName("Ensure negative Dock Location fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => 
            new DockLocation(-5)
        );
    }

    [Fact]
    [DisplayName("Ensure zero Dock Location fails")]
    public void Test2()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => 
            new DockLocation(0)
        );
    }
    
    [Fact]
    [DisplayName("Ensure update validations work")]
    public void Test3()
    {
        var dockLocation = new DockLocation(10);
        var result = dockLocation.UpdateBayNumber(-3);
        
        Assert.False(result);
        Assert.Equal(10, dockLocation.BayNumber);
    }
    
    [Fact]
    [DisplayName("Ensure update validations work")]
    public void Test4()
    {
        var dockLocation = new DockLocation(10);
        var result = dockLocation.UpdateBayNumber(-3);

        result = dockLocation.UpdateBayNumber(15);
        
        Assert.True(result);
        Assert.Equal(15, dockLocation.BayNumber);
    }
}