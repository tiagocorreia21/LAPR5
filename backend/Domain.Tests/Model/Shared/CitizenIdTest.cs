using System.ComponentModel;
using Domain.Model.Shared;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Shared;

[TestSubject(typeof(CitizenId))]
public class CitizenIdTest
{
    [Fact]
    [DisplayName("Ensure creation of empty address fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            CitizenId citizenId = new CitizenId("");
        });
    }
}