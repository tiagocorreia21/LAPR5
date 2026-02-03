using DDDSample1.Domain.Shared;

namespace Domain.Model.Dock;

using System;

/// <summary>
/// Represents the length of a dock in meters.
/// </summary>
public class DockLength : IValueObject
{
    private double _value;

    /// <summary>
    /// Gets the length value in meters.
    /// </summary>
    public double Value
    {
        get { return _value; }
        private set { _value = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="DockLength"/> class with the specified value.
    /// </summary>
    /// <param name="value">The dock length value in meters. Must be positive.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is not positive.</exception>
    public DockLength(double value)
    {
        if (value <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(value), "Dock length must be positive");
        }

        _value = value;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// </summary>
    protected DockLength()
    {
    }

    /// <summary>
    /// Updates the dock length value.
    /// </summary>
    /// <param name="value">The new dock length value in meters. Must be positive.</param>
    /// <returns>
    /// <c>true</c> if the value was successfully updated; <c>false</c> if the value is invalid.
    /// </returns>
    public bool UpdateValue(double value)
    {
        if (value <= 0)
        {
            return false;
        }

        _value = value;
        return true;
    }

    /// <summary>
    /// Returns a string representation of the dock length value in meters.
    /// </summary>
    /// <returns>A string representing the dock length value followed by " m".</returns>
    public override string ToString()
    {
        return _value + " m";
    }
}
