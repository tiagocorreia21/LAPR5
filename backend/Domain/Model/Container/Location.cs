using DDDSample1.Domain.Shared;

namespace Domain.Model.Container;

using System;

/// Represents a 3D location in a container stack.

public class Location : IValueObject
{
    private int _bay;
    private int _row;
    private int _tier;
    
    /// Gets the bay number (horizontal position along the ship/yard).

    public int Bay
    {
        get { return _bay; }
        private set { _bay = value; }
    }
    
    /// Gets the row number (horizontal position across the ship/yard).

    public int Row
    {
        get { return _row; }
        private set { _row = value; }
    }
    
    /// Gets the tier number (vertical position/height).

    public int Tier
    {
        get { return _tier; }
        private set { _tier = value; }
    }
    
    /// Initializes a new instance of the <see cref="Location"/> class with the specified coordinates.
    /// <param name="bay">The bay number. Must be greater than 0.</param>
    /// <param name="row">The row number. Must be greater than 0.</param>
    /// <param name="tier">The tier number. Must be greater than 0.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when any coordinate is less than or equal to 0.</exception>
    public Location(int bay, int row, int tier)
    {
        if (bay <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(bay), "Bay must be greater than 0.");
        }
        if (row <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(row), "Row must be greater than 0.");
        }
        if (tier <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(tier), "Tier must be greater than 0.");
        }

        _bay = bay;
        _row = row;
        _tier = tier;
    }
    
    /// Parameterless constructor for Entity Framework.

    protected Location()
    {
    }
    
    /// Updates the location coordinates.
    /// <param name="bay">The new bay number. Must be greater than 0.</param>
    /// <param name="row">The new row number. Must be greater than 0.</param>
    /// <param name="tier">The new tier number. Must be greater than 0.</param>
    /// <exception cref="ArgumentOutOfRangeException">Thrown when any coordinate is less than or equal to 0.</exception>
    public void UpdateLocation(int bay, int row, int tier)
    {
        if (bay <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(bay), "Bay must be greater than 0.");
        }
        if (row <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(row), "Row must be greater than 0.");
        }
        if (tier <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(tier), "Tier must be greater than 0.");
        }

        _bay = bay;
        _row = row;
        _tier = tier;
    }

    /// <summary>
    /// Returns a string representation of the location in the format "Bay:X, Row:Y, Tier:Z".
    /// </summary>
    public override string ToString()
    {
        return $"Bay:{_bay}, Row:{_row}, Tier:{_tier}";
    }
}