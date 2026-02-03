using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselVisitNotification;

using System;

/// <summary>
/// Represents the Estimated Time of Departure (ETD) - Exit Date for a vessel visit.
/// </summary>
public class ETD : IValueObject
{
    private DateTime _exitDate;

    /// <summary>
    /// Gets the exit date value.
    /// This property is read-only and can only be updated through the <see cref="UpdateExitDate"/> method.
    /// </summary>
    public DateTime ExitDate
    {
        get { return _exitDate; }
        private set { _exitDate = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="ETD"/> class with the specified exit date.
    /// </summary>
    /// <param name="exitDate">The estimated exit date for the vessel.</param>
    /// <exception cref="ArgumentException">Thrown when the exit date is in the past.</exception>
    public ETD(DateTime exitDate)
    {
        ValidateDateOrThrow(exitDate);
        _exitDate = exitDate;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected ETD()
    {
    }

    /// <summary>
    /// Updates the exit date.
    /// </summary>
    /// <param name="exitDate">The new exit date.</param>
    /// <returns>True if the date was updated successfully; otherwise, false.</returns>
    /// <exception cref="ArgumentException">Thrown when the exit date is in the past.</exception>
    public bool UpdateExitDate(DateTime exitDate)
    {
        ValidateDateOrThrow(exitDate);
        if (_exitDate == exitDate)
        {
            return false;
        }
        _exitDate = exitDate;
        return true;
    }

    /// <summary>
    /// Validates that the exit date is not in the past.
    /// </summary>
    /// <param name="exitDate">The date to validate.</param>
    /// <exception cref="ArgumentException">Thrown when the date is in the past.</exception>
    private void ValidateDateOrThrow(DateTime exitDate)
    {
        if (exitDate < DateTime.UtcNow)
        {
            throw new ArgumentException("Exit date cannot be in the past.", nameof(exitDate));
        }
    }

    /// <summary>
    /// Returns a string representation of the ETD.
    /// </summary>
    /// <returns>A string that represents the exit date.</returns>
    public override string ToString()
    {
        return $"ETD: {_exitDate:yyyy-MM-dd HH:mm:ss} UTC";
    }

    /// <summary>
    /// Determines whether the specified object is equal to the current ETD.
    /// </summary>
    /// <param name="obj">The object to compare with the current ETD.</param>
    /// <returns>True if the specified object is equal to the current ETD; otherwise, false.</returns>
    public override bool Equals(object obj)
    {
        if (obj == null || GetType() != obj.GetType())
        {
            return false;
        }

        ETD other = (ETD)obj;
        return _exitDate == other._exitDate;
    }

    /// <summary>
    /// Serves as the default hash function.
    /// </summary>
    /// <returns>A hash code for the current ETD.</returns>
    public override int GetHashCode()
    {
        return _exitDate.GetHashCode();
    }
}