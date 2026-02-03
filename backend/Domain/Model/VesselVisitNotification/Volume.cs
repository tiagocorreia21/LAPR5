using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselVisitNotification;

using System;

/// Represents the volume (number of containers) for a vessel.
/// The value must be a non-negative integer.
public class Volume : IValueObject
{
    private int _value;

    /// Gets the volume value (number of containers).
    /// This property is read-only and can only be updated through the <see cref="UpdateValue"/> method.
    public int Value
    {
        get { return _value; }
        private set { _value = value; }
    }

    /// Initializes a new instance of the <see cref="Volume"/> class with the specified value.
    /// <param name="value">The number of containers. Must be non-negative.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is negative.</exception>
    public Volume(int value)
    {
        ValidateValueOrThrow(value);
        _value = value;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected Volume()
    {
    }

    /// <summary>
    /// Updates the volume value.
    /// </summary>
    /// <param name="value">The new number of containers. Must be non-negative.</param>
    /// <returns>True if the value was updated successfully; otherwise, false.</returns>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is negative.</exception>
    public bool UpdateValue(int value)
    {
        ValidateValueOrThrow(value);
        if (_value == value)
        {
            return false;
        }
        _value = value;
        return true;
    }

    /// <summary>
    /// Validates that the value is non-negative.
    /// </summary>
    /// <param name="value">The value to validate.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is negative.</exception>
    private void ValidateValueOrThrow(int value)
    {
        if (value < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(value), "Volume (number of containers) cannot be negative.");
        }
    }

    /// <summary>
    /// Returns a string representation of the volume.
    /// </summary>
    /// <returns>A string that represents the current volume.</returns>
    public override string ToString()
    {
        return $"{_value} containers";
    }

    /// <summary>
    /// Determines whether the specified object is equal to the current volume.
    /// </summary>
    /// <param name="obj">The object to compare with the current volume.</param>
    /// <returns>True if the specified object is equal to the current volume; otherwise, false.</returns>
    public override bool Equals(object obj)
    {
        if (obj == null || GetType() != obj.GetType())
        {
            return false;
        }

        Volume other = (Volume)obj;
        return _value == other._value;
    }

    /// <summary>
    /// Serves as the default hash function.
    /// </summary>
    /// <returns>A hash code for the current volume.</returns>
    public override int GetHashCode()
    {
        return _value.GetHashCode();
    }
}