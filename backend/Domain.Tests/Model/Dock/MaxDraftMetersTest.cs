using System.ComponentModel;
using Domain.Model.Dock;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Dock;

[TestSubject(typeof(MaxDraftMeters))]
public class MaxDraftMetersTest
{
    [Fact]
    [DisplayName("Ensure max draft meters with negative value fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => 
            new MaxDraftMeters(-1)
        );
    }

    [Fact]
    [DisplayName("Ensure update with negative value fails")]
    public void Test2()
    {
        var maxDraft = new MaxDraftMeters(10);
        var result = maxDraft.UpdateValue(-5);
        Assert.False(result);
        Assert.Equal(10, maxDraft.Value);
    }
}
