using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselVisitNotification;

using System;

/// <summary>
/// Represents the Estimated Time of Arrival (ETA) - Entry Date for a vessel visit.
/// </summary>
public class ETA : IValueObject
{
    private DateTime _entryDate;

    /// <summary>
    /// Gets the entry date value.
    /// This property is read-only and can only be updated through the <see cref="UpdateEntryDate"/> method.
    /// </summary>
    public DateTime EntryDate
    {
        get { return _entryDate; }
        private set { _entryDate = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="ETA"/> class with the specified entry date.
    /// </summary>
    /// <param name="entryDate">The estimated entry date for the vessel.</param>
    /// <exception cref="ArgumentException">Thrown when the entry date is in the past.</exception>
    public ETA(DateTime entryDate)
    {
        ValidateDateOrThrow(entryDate);
        _entryDate = entryDate;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected ETA()
    {
    }

    /// <summary>
    /// Updates the entry date.
    /// </summary>
    /// <param name="entryDate">The new entry date.</param>
    /// <returns>True if the date was updated successfully; otherwise, false.</returns>
    /// <exception cref="ArgumentException">Thrown when the entry date is in the past.</exception>
    public bool UpdateEntryDate(DateTime entryDate)
    {
        ValidateDateOrThrow(entryDate);
        if (_entryDate == entryDate)
        {
            return false;
        }
        _entryDate = entryDate;
        return true;
    }

    /// <summary>
    /// Validates that the entry date is not in the past.
    /// </summary>
    /// <param name="entryDate">The date to validate.</param>
    /// <exception cref="ArgumentException">Thrown when the date is in the past.</exception>
    private void ValidateDateOrThrow(DateTime entryDate)
    {
        if (entryDate < DateTime.UtcNow)
        {
            throw new ArgumentException("Entry date cannot be in the past.", nameof(entryDate));
        }
    }

    /// <summary>
    /// Returns a string representation of the ETA.
    /// </summary>
    /// <returns>A string that represents the entry date.</returns>
    public override string ToString()
    {
        return $"ETA: {_entryDate:yyyy-MM-dd HH:mm:ss} UTC";
    }

    /// <summary>
    /// Determines whether the specified object is equal to the current ETA.
    /// </summary>
    /// <param name="obj">The object to compare with the current ETA.</param>
    /// <returns>True if the specified object is equal to the current ETA; otherwise, false.</returns>
    public override bool Equals(object obj)
    {
        if (obj == null || GetType() != obj.GetType())
        {
            return false;
        }

        ETA other = (ETA)obj;
        return _entryDate == other._entryDate;
    }

    /// <summary>
    /// Serves as the default hash function.
    /// </summary>
    /// <returns>A hash code for the current ETA.</returns>
    public override int GetHashCode()
    {
        return _entryDate.GetHashCode();
    }
}