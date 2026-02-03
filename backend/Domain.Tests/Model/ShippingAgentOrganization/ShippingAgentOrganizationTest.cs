using System.ComponentModel;
using Domain.Model;
using Domain.Model.Shared;
using Domain.Model.ShippingAgentOrganization;
using JetBrains.Annotations;

namespace Domain.Tests.Model.ShippingAgentOrganization;

[TestSubject(typeof(Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization))]
public class ShippingAgentOrganizationTest
{
    [Fact]
    [DisplayName("Ensure ShippingAgentOrganization with empty name fails")]
    public void Test1()
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var shippingAgentOrganization = new Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization(
                new ShippingAgentOrganizationIdentifier("SAO123"),
                new Name(""),
                new Name("Alt Name"),
                new Address("123 Main St", "12345"),
                TaxNumber.Create("PT123456789"));
        });
    }

    [Fact]
    [DisplayName("Ensure ShippingAgentOrganization with empty alternative name fails")]
    public void Test2()
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var shippingAgentOrganization = new Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization(
                new ShippingAgentOrganizationIdentifier("SAO123"),
                new Name("Name"),
                new Name(""),
                new Address("123 Main St", "12345"),
                TaxNumber.Create("PT123456789"));
        });
    }

    [Fact]
    [DisplayName("Ensure ShippingAgentOrganization with empty identifier fails")]
    public void Test3()
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var shippingAgentOrganization = new Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization(
                new ShippingAgentOrganizationIdentifier(""),
                new Name("Name"),
                new Name("Alternative Name"),
                new Address("123 Main St", "12345"),
                TaxNumber.Create("PT123456789"));
        });
    }

    [Fact]
    [DisplayName("Ensure ShippingAgentOrganization with empty address fails")]
    public void Test4()
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var shippingAgentOrganization = new Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization(
                new ShippingAgentOrganizationIdentifier(""),
                new Name("Name"),
                new Name("Alternative Name"),
                new Address("123 Main St", "12345"),
                TaxNumber.Create("PT123456789"));
        });
    }

    [Fact]
    [DisplayName("Ensure ShippingAgentOrganization with invalid tax number fails")]
    public void test5()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            var shippingAgentOrganization = new Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization(
                new ShippingAgentOrganizationIdentifier("abc123"),
                new Name("Name"),
                new Name("Alternative Name"),
                new Address("123 Main St", "12345"),
                TaxNumber.Create("123456789")
            );
        });
    }
    
    [Fact]
    [DisplayName("Ensure ShippingAgentOrganization with empty tax number fails")]
    public void test6()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            var shippingAgentOrganization = new Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization(
                new ShippingAgentOrganizationIdentifier("abc123"),
                new Name("Name"),
                new Name("Alternative Name"),
                new Address("123 Main St", "12345"),
                TaxNumber.Create("")
            );
        });
    }
}