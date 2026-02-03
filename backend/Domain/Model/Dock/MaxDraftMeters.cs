using DDDSample1.Domain.Shared;

namespace Domain.Model.Dock;

using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

/// <summary>
/// Represents the maximum draft in meters for a dock.
/// </summary>

public class MaxDraftMeters : IValueObject
{

    private double _value;

    /// <summary>
    /// Gets the maximum draft value in meters.
    /// This property is read-only and can only be updated through the <see cref="UpdateValue"/> method.
    /// </summary>
    public double Value
    {
        get { return _value; }
        private set { _value = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="MaxDraftMeters"/> class with the specified value.
    /// </summary>
    /// <param name="value">The maximum draft value in meters. Must be non-negative.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is negative.</exception>
    public MaxDraftMeters(double value)
    {
        if (value < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(value), "Max draft must be non-negative");
        }

        _value = value;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected MaxDraftMeters()
    {
    }

    /// <summary>
    /// Updates the maximum draft value.
    /// </summary>
    /// <param name="value">The new maximum draft value in meters. Must be non-negative.</param>
    /// <returns>
    /// <c>true</c> if the value was successfully updated; <c>false</c> if the value is invalid.
    /// </returns>
    public bool UpdateValue(double value)
    {
        if (value < 0)
        {
            return false;
        }

        _value = value;
        return true;
    }

    /// <summary>
    /// Returns a string representation of the maximum draft value in meters.
    /// </summary>
    /// <returns>A string representing the maximum draft value followed by " m".</returns>
    public override string ToString()
    {
        return _value + " m";
    }
}