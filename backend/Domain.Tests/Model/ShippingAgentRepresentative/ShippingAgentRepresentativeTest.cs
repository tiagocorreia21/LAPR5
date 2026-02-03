using System.ComponentModel;
using Domain.Model.Shared;
using JetBrains.Annotations;

namespace Domain.Tests.Model.ShippingAgentRepresentative;

[TestSubject(typeof(Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative))]
public class ShippingAgentRepresentativeTest
{
    [Fact]
    [DisplayName("Ensure shipping agent representative with empty name fails")]
    public void Test1()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var shippingAgentRepresentative = new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
                new Name(""),
                new Email("example@isep.ipp.pt"),
                new PhoneNumber("987654"),
                new CitizenId("123456qwe"));
        });
    }

    [Fact]
    [DisplayName("Ensure shipping agent representative with empty email fails")]
    public void Test2()
    {
        Assert.Throws<ArgumentNullException>(() =>
        {
            // Arrange
            var shippingAgentRepresentative = new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
                new Name("Name"),
                new Email(""),
                new PhoneNumber("987654"),
                new CitizenId("123456qwe"));
        });
    }

    [Fact]
    [DisplayName("Ensure shipping agent representative with empty phone number fails")]
    public void Test3()
    {
        Assert.Throws<ArgumentNullException>(() =>
        {
            // Arrange
            var shippingAgentRepresentative = new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
                new Name("Name"),
                new Email("example@isep.ipp.pt"),
                new PhoneNumber(""),
                new CitizenId("123456qwe"));
        });
    }

    [Fact]
    [DisplayName("Ensure shipping agent representative with empty citizen id fails")]
    public void Test4()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var shippingAgentRepresentative = new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
                new Name("Name"),
                new Email("example@isep.ipp.pt"),
                new PhoneNumber("987654321"),
                new CitizenId(""));
        });
    }

    [Fact]
    [DisplayName("Ensure the status is created correctly when shipping agent representative is created")]
    public void Test5()
    {
        // Act & Arrange
        var sar = new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
            new Name("Name"),
            new Email("example@isep.ipp.pt"),
            new PhoneNumber("987654321"),
            new CitizenId("123456"));

        // Assert
        Assert.Equal(Status.Active, sar.Status);
    }
}