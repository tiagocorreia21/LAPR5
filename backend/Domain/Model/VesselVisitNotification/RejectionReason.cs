using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselVisitNotification;

using System;

/// <summary>
/// Represents the reason for rejecting a vessel visit notification.
/// This value object should only be populated when the VisitStatus is REJECTED.
/// </summary>
public class RejectionReason : IValueObject
{
    private string _value = string.Empty;

    /// <summary>
    /// Gets the rejection reason value.
    /// This property is read-only and can only be updated through the <see cref="Update"/> method.
    /// </summary>
    public string Value
    {
        get { return _value; }
        private set { _value = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="RejectionReason"/> class with the specified value.
    /// </summary>
    /// <param name="value">The reason for rejection. Cannot be null, empty, or whitespace.</param>
    /// <exception cref="ArgumentException">Thrown when the value is null, empty, or whitespace.</exception>
    public RejectionReason(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Rejection reason cannot be empty", nameof(value));

        _value = value.Trim();
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected RejectionReason()
    {
    }

    /// <summary>
    /// Updates the rejection reason value.
    /// </summary>
    /// <param name="value">The new rejection reason. Cannot be null, empty, or whitespace.</param>
    /// <returns>
    /// <c>true</c> if the value was successfully updated; <c>false</c> if the value is invalid.
    /// </returns>
    public bool Update(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return false;

        _value = value.Trim();
        return true;
    }

    /// <summary>
    /// Returns a string representation of the rejection reason.
    /// </summary>
    /// <returns>The rejection reason as a string.</returns>
    public override string ToString()
    {
        return Value;
    }

    /// <summary>
    /// Determines whether the specified object is equal to the current rejection reason.
    /// </summary>
    /// <param name="obj">The object to compare with the current rejection reason.</param>
    /// <returns>True if the specified object is equal to the current rejection reason; otherwise, false.</returns>
    public override bool Equals(object obj)
    {
        if (obj == null || GetType() != obj.GetType())
        {
            return false;
        }

        RejectionReason other = (RejectionReason)obj;
        return _value == other._value;
    }

    /// <summary>
    /// Serves as the default hash function.
    /// </summary>
    /// <returns>A hash code for the current rejection reason.</returns>
    public override int GetHashCode()
    {
        return _value.GetHashCode();
    }
}