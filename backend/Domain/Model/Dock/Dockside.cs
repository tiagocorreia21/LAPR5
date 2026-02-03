using DDDSample1.Domain.Shared;

namespace Domain.Model.Dock;

using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

/// <summary>
/// Represents a dockside entity with a unique identifier and a value.
/// </summary>

public class Dockside : IValueObject
{
    private string _value = string.Empty;

    /// <summary>
    /// Gets the value of the dockside.
    /// This property is read-only and can only be updated through the <see cref="Update"/> method.
    /// </summary>
    public string Value
    {
        get { return _value; }
        private set { _value = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="Dockside"/> class with the specified value.
    /// </summary>
    /// <param name="value">The value of the dockside. Cannot be null, empty, or whitespace.</param>
    /// <exception cref="ArgumentException">Thrown when the value is null, empty, or whitespace.</exception>
    public Dockside(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Dockside cannot be empty", nameof(value));

        _value = value.Trim();
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected Dockside()
    {
    }

    /// <summary>
    /// Updates the value of the dockside.
    /// </summary>
    /// <param name="value">The new value of the dockside. Cannot be null, empty, or whitespace.</param>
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
    /// Returns a string representation of the dockside value.
    /// </summary>
    /// <returns>The value of the dockside as a string.</returns>
    public override string ToString()
    {
        return Value;
    }
}