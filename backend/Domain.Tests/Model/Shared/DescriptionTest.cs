using Domain.Model.Shared;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Shared;

[TestSubject(typeof(Description))]
public class DescriptionTest
{
    [Fact]
    public void Constructor_TrimsValue_WhenProvided()
    {
        var desc = new Description("  trimmed value  ");
        Assert.Equal("trimmed value", desc.Value);
    }

    [Fact]
    public void Constructor_AllowsNull_SetsValueToNull()
    {
        var desc = new Description(null);
        Assert.Null(desc.Value);
    }

    [Fact]
    public void ToString_ReturnsEmpty_WhenValueIsNull()
    {
        var desc = new Description(null);
        Assert.Equal(string.Empty, desc.ToString());
    }

    [Fact]
    public void ToString_ReturnsValue_WhenNotNull()
    {
        var desc = new Description("value");
        Assert.Equal("value", desc.ToString());
    }

    [Fact]
    public void Equals_ReturnsTrue_ForSameTrimmedValue()
    {
        var a = new Description(" same ");
        var b = new Description("same");
        Assert.Equal(a, b);
        Assert.True(a.Equals(b));
    }

    [Fact]
    public void Equals_ReturnsFalse_ForDifferentValue_OrDifferentType_OrNull()
    {
        var a = new Description("one");
        var b = new Description("two");
        Assert.NotEqual(a, b);
        Assert.False(a.Equals("one")); // different type
        Assert.False(a.Equals(null));
    }

    [Fact]
    public void GetHashCode_MatchesForEqualValues_AndZeroForNull()
    {
        var a = new Description("hashme");
        var b = new Description("hashme");
        Assert.Equal(a.GetHashCode(), b.GetHashCode());

        var nullDesc = new Description(null);
        Assert.Equal(0, nullDesc.GetHashCode());
    }

    [Fact]
    public void ImplicitOperator_ReturnsValue_AndHandlesNullDescription()
    {
        var desc = new Description("implicit");
        string s = desc;
        Assert.Equal(desc.Value, s);

        Description nullDesc = null;
        string nullString = nullDesc;
        Assert.Null(nullString);
    }
}
