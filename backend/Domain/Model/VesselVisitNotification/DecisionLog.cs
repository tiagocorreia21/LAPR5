using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselVisitNotification;

/// <summary>
/// Value Object representing an audit log entry for approval/rejection decisions
/// </summary>
public class DecisionLog : IValueObject
{
    public DateTime Timestamp { get; private set; }
    public string OfficerId { get; private set; }
    public DecisionOutcome Outcome { get; private set; }
    public string? Notes { get; private set; }

    /// <summary>
    /// Parameterless constructor for Entity Framework
    /// </summary>
    protected DecisionLog() { }

    public DecisionLog(string officerId, DecisionOutcome outcome, string? notes = null)
    {
        if (string.IsNullOrWhiteSpace(officerId))
            throw new ArgumentException("Officer ID cannot be null or empty.", nameof(officerId));

        OfficerId = officerId;
        Outcome = outcome;
        Notes = notes;
        Timestamp = DateTime.UtcNow;
    }

    public override bool Equals(object? obj)
    {
        if (obj is not DecisionLog other) return false;
        return Timestamp == other.Timestamp && 
               OfficerId == other.OfficerId && 
               Outcome == other.Outcome;
    }

    public override int GetHashCode()
    {
        return HashCode.Combine(Timestamp, OfficerId, Outcome);
    }

    public override string ToString()
    {
        return $"Decision by {OfficerId} at {Timestamp:yyyy-MM-dd HH:mm:ss} UTC: {Outcome}" +
               (Notes != null ? $" - {Notes}" : "");
    }
}

/// <summary>
/// Enum representing the outcome of a decision
/// </summary>
public enum DecisionOutcome
{
    APPROVED,
    REJECTED,
    PENDING,
    RESCHEDULED,
    CANCELLED
}

