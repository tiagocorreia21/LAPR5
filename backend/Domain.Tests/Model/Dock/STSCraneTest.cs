using System.ComponentModel;
using Domain.Model.Dock;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Dock;

[TestSubject(typeof(STSCrane))]
public class STSCraneTest
{
    [Fact]
    [DisplayName("Ensure STSCrane count with negative value fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => 
            new STSCrane(-1)
        );
    }

    [Fact]
    [DisplayName("Ensure update on STSCrane with negative count fails")]
    public void Test2()
    {
        var stsCrane = new STSCrane(5, "ModelX");
        
        var result = stsCrane.UpdateCount(-3);
        
        Assert.False(result);
    }
    
    [Fact]
    [DisplayName("Ensure update on STSCrane with valid count works")]
    public void Test3()
    {
        var stsCrane = new STSCrane(5, "ModelX");
        
        var result = stsCrane.UpdateCount(10);
        
        Assert.True(result);
    }
}