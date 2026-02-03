using System.ComponentModel;
using Domain.Model;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Shared;

[TestSubject(typeof(Address))]
public class AddressTest
{
    [Fact]
    [DisplayName("Ensure creation of empty address fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var address = new Address("", "");
        });
    }
}