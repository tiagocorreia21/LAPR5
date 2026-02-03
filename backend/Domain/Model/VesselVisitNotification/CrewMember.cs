using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselVisitNotification;

/// <summary>
/// Represents detailed information about an individual crew member.
/// Used when compliance with security protocols requires detailed crew information.
/// </summary>
public class CrewMember : IValueObject
{
    /// <summary>
    /// Gets the crew member's full name.
    /// </summary>
    public string FullName { get; private set; } = string.Empty;

    /// <summary>
    /// Gets the crew member's citizen ID / passport number.
    /// </summary>
    public string CitizenId { get; private set; } = string.Empty;

    /// <summary>
    /// Gets the crew member's nationality (ISO 3166-1 alpha-2 country code).
    /// </summary>
    public string Nationality { get; private set; } = string.Empty;

    /// <summary>
    /// Gets the crew member's role/position on the vessel (optional).
    /// </summary>
    public string? Role { get; private set; }

    /// <summary>
    /// Parameterless constructor for Entity Framework and JSON deserialization.
    /// </summary>
    public CrewMember() { }

    /// <summary>
    /// Initializes a new instance of the <see cref="CrewMember"/> class.
    /// </summary>
    /// <param name="fullName">The crew member's full name (required).</param>
    /// <param name="citizenId">The crew member's citizen ID/passport (required).</param>
    /// <param name="nationality">The crew member's nationality ISO code (required).</param>
    /// <param name="role">The crew member's role/position (optional).</param>
    /// <exception cref="ArgumentException">Thrown when required parameters are invalid.</exception>
    public CrewMember(string fullName, string citizenId, string nationality, string? role = null)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new ArgumentException("Crew member full name cannot be empty.", nameof(fullName));

        if (string.IsNullOrWhiteSpace(citizenId))
            throw new ArgumentException("Crew member citizen ID cannot be empty.", nameof(citizenId));

        if (string.IsNullOrWhiteSpace(nationality))
            throw new ArgumentException("Crew member nationality cannot be empty.", nameof(nationality));

        // Validate nationality is a 2-letter code
        if (nationality.Length != 2)
            throw new ArgumentException("Nationality must be a valid ISO 3166-1 alpha-2 country code (2 letters).", nameof(nationality));

        FullName = fullName.Trim();
        CitizenId = citizenId.Trim();
        Nationality = nationality.ToUpperInvariant();
        Role = string.IsNullOrWhiteSpace(role) ? null : role.Trim();
    }

    /// <summary>
    /// Returns a string representation of the crew member.
    /// </summary>
    public override string ToString()
    {
        var roleText = string.IsNullOrEmpty(Role) ? "" : $" ({Role})";
        return $"{FullName}{roleText} - {CitizenId} - {Nationality}";
    }

    /// <summary>
    /// Determines whether the specified object is equal to the current crew member.
    /// </summary>
    public override bool Equals(object? obj)
    {
        if (obj == null || GetType() != obj.GetType())
            return false;

        var other = (CrewMember)obj;
        return FullName == other.FullName
               && CitizenId == other.CitizenId
               && Nationality == other.Nationality
               && Role == other.Role;
    }

    /// <summary>
    /// Serves as the default hash function.
    /// </summary>
    public override int GetHashCode()
    {
        return HashCode.Combine(FullName, CitizenId, Nationality, Role);
    }
}
