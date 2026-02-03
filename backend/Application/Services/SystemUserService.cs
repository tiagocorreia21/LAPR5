using Application.IServices;
using Domain.DTO.User;
using Domain.Factory;
using Domain.IRepository;
using Domain.Mapper;
using Domain.Model.User;

namespace Application.Services;

public class SystemUserService : ISystemUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IAuth0ManagementService _auth0Service;
    private readonly Auth0InvitationService _invitationService;

    public SystemUserService(
        IUserRepository userRepository, 
        IAuth0ManagementService auth0Service,
        Auth0InvitationService invitationService)
    {
        _userRepository = userRepository;
        _auth0Service = auth0Service;
        _invitationService = invitationService;
    }

    public async Task<UserResponseDTO> CreatePendingUser(CreateUserRequestDTO dto)
    {
        // Check if user with email already exists
        if (_userRepository.ExistsByEmail(dto.Email))
        {
            throw new InvalidOperationException($"User with email {dto.Email} already exists");
        }

        // Create user with PENDING status
        var user = UserFactory.CreatePendingUser(dto);
        var createdUser = _userRepository.Add(user);

        return UserMapper.DomainToResponseDto(createdUser);
    }

    public async Task<UserResponseDTO> AssignRole(long userId, AssignRoleRequestDTO dto)
    {
        var user = _userRepository.GetById(userId);
        if (user == null)
        {
            throw new ArgumentException($"User with ID {userId} not found");
        }

        if (user.Status != UserStatus.PENDING && user.Status != UserStatus.READY_TO_INVITE)
        {
            throw new InvalidOperationException("Cannot assign role to user with current status");
        }

        // Parse and assign role
        var role = dto.Role.ToUpper() switch
        {
            "ADMIN" or "ADMINISTRATOR" => UserRoles.Administrator,
            "PORT_AUTHORITY" or "PORTAUTHORITY" => UserRoles.PortAuthor,
            "LOGISTICS_OPERATOR" or "OPERATOR" => UserRoles.Operator,
            "SHIPPING_AGENT" or "SHIPPINGAGENT" => UserRoles.ShippingAgent,
            _ => throw new ArgumentException($"Invalid role: {dto.Role}")
        };

        user.UpdateRole(role);
        var updatedUser = _userRepository.UpdateUser(userId, user);

        return UserMapper.DomainToResponseDto(updatedUser);
    }

    public async Task<UserResponseDTO> SendInvitation(long userId)
    {
        var user = _userRepository.GetById(userId);
        if (user == null)
        {
            throw new ArgumentException($"User with ID {userId} not found");
        }

        if (user.Status != UserStatus.READY_TO_INVITE)
        {
            throw new InvalidOperationException("User must have READY_TO_INVITE status and an assigned role");
        }

        // Create user in Auth0
        var auth0UserId = await _auth0Service.CreateUserInAuth0(
            user.Email.Value,
            user.Name.NameString
        );

        // Store Auth0 user ID
        user.SetExternalId(auth0UserId);

        // Assign Auth0 role based on domain role
        var auth0RoleName = MapDomainRoleToAuth0Role(user.Role);
        var auth0RoleId = await _auth0Service.GetAuth0RoleIdByName(auth0RoleName);
        await _auth0Service.AssignRoleToUser(auth0UserId, auth0RoleId);

        // Log invitation instructions
        await _invitationService.SendPasswordSetupInstructionsAsync(user.Email.Value);

        // Update status to INVITED
        user.UpdateStatus(UserStatus.INVITED);
        var updatedUser = _userRepository.UpdateUser(userId, user);

        return UserMapper.DomainToResponseDto(updatedUser);
    }

    public async Task<UserResponseDTO> CreateAndInviteUser(CreateUserRequestDTO dto)
    {
        Console.WriteLine($"🔧 CreateAndInviteUser called for: {dto.Email}");
        
        // Validate input
        if (string.IsNullOrWhiteSpace(dto.Email))
        {
            throw new ArgumentException("Email is required");
        }
        if (string.IsNullOrWhiteSpace(dto.Name))
        {
            throw new ArgumentException("Name is required");
        }
        if (string.IsNullOrWhiteSpace(dto.Role))
        {
            throw new ArgumentException("Role is required");
        }

        // Check if user with email already exists in our database
        try
        {
            if (_userRepository.ExistsByEmail(dto.Email))
            {
                throw new InvalidOperationException($"User with email {dto.Email} already exists");
            }
        }
        catch (ArgumentException)
        {
            // Email validation failed - let it propagate
            throw;
        }
        catch (Exception ex)
        {
            // Log and wrap database errors
            throw new InvalidOperationException($"Error checking email uniqueness: {ex.Message}", ex);
        }

        // Parse and validate role
        Console.WriteLine($"📝 Parsing role: {dto.Role}");
        var role = ParseRole(dto.Role);
        Console.WriteLine($"✅ Role parsed: {role}");
        
        try
        {
            // Create user in Auth0 first
            Console.WriteLine($" Step 1: Creating user in Auth0...");
            var auth0UserId = await _auth0Service.CreateUserInAuth0(dto.Email, dto.Name);
            Console.WriteLine($" Auth0 user created with ID: {auth0UserId}");

            // Assign Auth0 role
            Console.WriteLine($"✅ Step 2: Assigning role {role} to user...");
            var auth0RoleName = MapDomainRoleToAuth0Role(role);
            Console.WriteLine($"   Mapped to Auth0 role name: {auth0RoleName}");
            var auth0RoleId = await _auth0Service.GetAuth0RoleIdByName(auth0RoleName);
            Console.WriteLine($"   Auth0 role ID: {auth0RoleId}");
            await _auth0Service.AssignRoleToUser(auth0UserId, auth0RoleId);
            Console.WriteLine($"✅ Role assigned successfully");

            // Log invitation instructions
            Console.WriteLine($"✅ Step 3: User invitation completed");
            await _invitationService.SendPasswordSetupInstructionsAsync(dto.Email);
            Console.WriteLine($"   💡 User should visit login page and use 'Forgot Password'");

            // Create domain user with INVITED status
            Console.WriteLine($"✅ Step 4: Saving user to database...");
            var user = UserFactory.CreateInvitedUser(dto, role, auth0UserId);
            var createdUser = _userRepository.Add(user);
            Console.WriteLine($" User saved to database with ID: {createdUser.Id}");

            Console.WriteLine($" User creation completed successfully!");
            return UserMapper.DomainToResponseDto(createdUser);
        }
        catch (HttpRequestException)
        {
            // Auth0 API error - let it propagate to controller
            throw;
        }
        catch (Exception ex)
        {
            // Unexpected error - wrap with context
            throw new InvalidOperationException($"Error creating user: {ex.Message}", ex);
        }
    }

    private UserRoles ParseRole(string roleString)
    {
        return roleString?.ToUpper() switch
        {
            "ADMIN" or "ADMINISTRATOR" => UserRoles.Administrator,
            "PORT_AUTHORITY" or "PORTAUTHORITY" => UserRoles.PortAuthor,
            "LOGISTICS_OPERATOR" or "OPERATOR" => UserRoles.Operator,
            "SHIPPING_AGENT" or "SHIPPINGAGENT" => UserRoles.ShippingAgent,
            _ => throw new ArgumentException($"Invalid role: {roleString}")
        };
    }

    private string MapDomainRoleToAuth0Role(UserRoles domainRole)
    {
        return domainRole switch
        {
            UserRoles.Administrator => "Administrator",
            UserRoles.PortAuthor => "PortAuthority",
            UserRoles.Operator => "LogisticOperator",
            UserRoles.ShippingAgent => "ShippingAgent",
            _ => throw new ArgumentException($"Cannot map domain role {domainRole} to Auth0 role")
        };
    }

    public async Task<UserResponseDTO> ActivateUser(string externalId)
    {
        var user = _userRepository.GetByExternalId(externalId);
        if (user == null)
        {
            throw new ArgumentException("User not found with provided external ID");
        }

        if (user.Status != UserStatus.INVITED)
        {
            throw new InvalidOperationException("User must be in INVITED status to activate");
        }

        user.Activate();
        var updatedUser = _userRepository.UpdateUser(user.Id, user);

        return UserMapper.DomainToResponseDto(updatedUser);
    }

    public async Task<IEnumerable<UserResponseDTO>> GetAllUsers()
    {
        var users = await _userRepository.GetAllAsync();
        return users.Select(UserMapper.DomainToResponseDto);
    }

    public UserResponseDTO GetUserById(long userId)
    {
        var user = _userRepository.GetById(userId);
        if (user == null)
        {
            throw new ArgumentException($"User with ID {userId} not found");
        }

        return UserMapper.DomainToResponseDto(user);
    }
}

