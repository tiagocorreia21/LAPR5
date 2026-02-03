using DDDSample1.Domain.Shared;

namespace Domain.Model.Dock;

using System;

/// <summary>
/// Represents the water depth at a dock in meters.
/// </summary>
public class DockDepth : IValueObject
{
    private double _value;

    /// <summary>
    /// Gets the depth value in meters.
    /// </summary>
    public double Value
    {
        get { return _value; }
        private set { _value = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="DockDepth"/> class with the specified value.
    /// </summary>
    /// <param name="value">The dock depth value in meters. Must be positive.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is not positive.</exception>
    public DockDepth(double value)
    {
        if (value <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(value), "Dock depth must be positive");
        }

        _value = value;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// </summary>
    protected DockDepth()
    {
    }

    /// <summary>
    /// Updates the dock depth value.
    /// </summary>
    /// <param name="value">The new dock depth value in meters. Must be positive.</param>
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
    /// Returns a string representation of the dock depth value in meters.
    /// </summary>
    /// <returns>A string representing the dock depth value followed by " m".</returns>
    public override string ToString()
    {
        return _value + " m";
    }
}
