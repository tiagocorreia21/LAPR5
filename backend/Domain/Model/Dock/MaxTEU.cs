using DDDSample1.Domain.Shared;

namespace Domain.Model.Dock;

using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

/// <summary>
/// Represents the maximum TEU (Twenty-foot Equivalent Unit) for a dock.
/// The value must be a non-negative integer and a multiple of 20.
/// </summary>
public class MaxTEU : IValueObject
{
    private int _value;

    /// <summary>
    /// Gets the maximum TEU value.
    /// This property is read-only and can only be updated through the <see cref="UpdateValue"/> method.
    /// </summary>
    public int Value
    {
        get { return _value; }
        private set { _value = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="MaxTEU"/> class with the specified value.
    /// </summary>
    /// <param name="value">The maximum TEU value. Must be non-negative and a multiple of 20.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is negative.</exception>
    /// <exception cref="ArgumentException">Thrown when the value is not a multiple of 20.</exception>
    public MaxTEU(int value)
    {
        ValidateValueOrThrow(value);
        _value = value;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected MaxTEU()
    {
    }

    /// <summary>
    /// Updates the maximum TEU value.
    /// </summary>
    /// <param name="value">The new maximum TEU value. Must be non-negative and a multiple of 20.</param>
    /// <returns>
    /// <c>true</c> if the value was successfully updated; <c>false</c> if the value is invalid.
    /// </returns>
    public bool UpdateValue(int value)
    {
        if (!validateTEU(value))
        {
            return false;
        }

        _value = value;
        return true;
    }

    /// <summary>
    /// Validates the TEU value.
    /// </summary>
    /// <param name="value">The value to validate.</param>
    /// <returns>
    /// <c>true</c> if the value is non-negative and a multiple of 20; otherwise, <c>false</c>.
    /// </returns>
    private static bool validateTEU(int value)
    {
        if (value < 0)
        {
            return false;
        }

        // TEU is measured in multiples of 20 (20-foot equivalent units)
        if (value % 20 != 0)
        {
            return false;
        }

        return true;
    }

    /// <summary>
    /// Validates the TEU value and throws an exception if it is invalid.
    /// </summary>
    /// <param name="value">The value to validate.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the value is negative.</exception>
    /// <exception cref="ArgumentException">Thrown when the value is not a multiple of 20.</exception>
    private static void ValidateValueOrThrow(int value)
    {
        if (value < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(value), "MaxTEU must be non-negative");
        }

        if (value % 20 != 0)
        {
            throw new ArgumentException("MaxTEU must be a multiple of 20.");
        }
    }

    /// <summary>
    /// Returns a string representation of the maximum TEU value.
    /// </summary>
    /// <returns>A string representing the maximum TEU value.</returns>
    public override string ToString()
    {
        return _value.ToString();
    }
}