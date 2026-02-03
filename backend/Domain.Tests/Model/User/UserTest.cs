using Domain.Model.Shared;
using Domain.Model.User;
using JetBrains.Annotations;
using TodoApi.Models;

namespace Domain.Tests.Model.User;

[TestSubject(typeof(Domain.Model.User.User))]
public class UserTest
{
    [Fact]
    public void EnsureUserWithEmptyEmailFails()
    {
        Assert.Throws<ArgumentNullException>(() =>
        {
            // Arrange
            var newUser = new Domain.Model.User.User(
                new Email(""),
                new Name("User 1"),
                UserRoles.Regular);
        });
    }

    [Fact]
    public void EnsureUserWithInvalidEmailFails()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var newUser = new Domain.Model.User.User(
                new Email("invalid-email"),
                new Name("User 1"),
                UserRoles.Regular);
        });
    }

    [Fact]
    public void EnsureUserWithInvalidNameFails()
    {
        Assert.Throws<ArgumentException>(() =>
        {
            // Arrange
            var newUser = new Domain.Model.User.User(
                new Email("user1@isep.ipp.pt"),
                new Name(""),
                UserRoles.Regular);
        });
    }
    
    [Fact]
    public void AllUserRolesAreDefinedAndInExpectedOrder()
    {
        var expected = new[]
        {
            "Administrator",
            "PortAuthor",
            "Operator",
            "ShippingAgent",
            "Regular"
        };

        var names = Enum.GetNames(typeof(UserRoles));
        
        Assert.Equal(expected.Length, names.Length);
        Assert.Equal(expected, names);
    }

    [Fact]
    public void EnsureUpdateUserRoleWorks()
    {
        var newUser = new Domain.Model.User.User(
            new Email("user1@isep.ipp.pt"),
            new Name("User 1"),
            UserRoles.Regular);
        
        newUser.UpdateRole(UserRoles.Administrator);
        
        Assert.Equal(UserRoles.Administrator, newUser.Role);
    }
    
}