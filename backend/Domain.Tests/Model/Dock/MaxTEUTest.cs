using System.ComponentModel;
using Domain.Model.Dock;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Dock;

[TestSubject(typeof(MaxTEU))]
public class MaxTEUTest
{
    [Fact]
    [DisplayName("Ensure negative Max TEU value fails validation")]
    public void Test1()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => 
            new MaxTEU(-20)
        );
    }

    [Fact]
    [DisplayName("Ensure non-multiple of 20 Max TEU value fails validation")]
    public void Test2()
    {
        Assert.Throws<ArgumentException>(() => 
            new MaxTEU(25)
        );
    }
}