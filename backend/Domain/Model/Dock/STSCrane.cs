using DDDSample1.Domain.Shared;

namespace Domain.Model.Dock;

using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

/// <summary>
/// Represents an STS (Ship-to-Shore) crane entity with a count and an optional model.
/// </summary>
public class STSCrane : IValueObject
{
    private int _count;

    private string? _model;

    /// <summary>
    /// Gets the count of STS cranes.
    /// This property is read-only and can only be updated through the <see cref="UpdateCount"/> method.
    /// </summary>
    public int Count
    {
        get { return _count; }
        private set { _count = value; }
    }

    /// <summary>
    /// Gets the model of the STS cranes.
    /// This property is read-only and can only be updated through the <see cref="UpdateModel"/> method.
    /// </summary>
    public string? Model
    {
        get { return _model; }
        private set { _model = value; }
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="STSCrane"/> class with the specified count and optional model.
    /// </summary>
    /// <param name="count">The number of STS cranes. Must be non-negative.</param>
    /// <param name="model">The model of the STS cranes. Can be null or whitespace.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when the count is negative.</exception>
    public STSCrane(int count, string? model = null)
    {
        if (count < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(count), "STSCrane count must be non-negative");
        }

        _count = count;
        _model = string.IsNullOrWhiteSpace(model) ? null : model.Trim();
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// </summary>
    protected STSCrane()
    {
    }

    /// <summary>
    /// Updates the count of STS cranes.
    /// </summary>
    /// <param name="count">The new count of STS cranes. Must be non-negative.</param>
    /// <returns>
    /// <c>true</c> if the count was successfully updated; <c>false</c> if the count is invalid.
    /// </returns>
    public bool UpdateCount(int count)
    {
        if (count < 0)
        {
            return false;
        }

        _count = count;
        return true;
    }

    /// <summary>
    /// Updates the model of the STS cranes.
    /// </summary>
    /// <param name="model">The new model of the STS cranes. Can be null or whitespace.</param>
    /// <returns>Always returns <c>true</c>.</returns>
    public bool UpdateModel(string? model)
    {
        _model = string.IsNullOrWhiteSpace(model) ? null : model.Trim();
        return true;
    }

    /// <summary>
    /// Returns a string representation of the STS crane entity.
    /// </summary>
    /// <returns>
    /// A string representing the count and model of the STS cranes, or just the count if the model is null.
    /// </returns>
    public override string ToString()
    {
        if (_model == null)
        {
            return _count + " STS crane(s)";
        }

        return _count + "x " + _model;
    }
}