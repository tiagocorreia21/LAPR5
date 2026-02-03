using DDDSample1.Domain.Shared;

namespace Domain.Model.Vessel;

public class Category : IValueObject
{
    public enum CategoryType
    {
        FeederVessels,
        PanamaxVessels,
        PostPanamaxVessels,
        UltraLargeContainerVessels
    }

    public CategoryType Value { get; private set; }

    protected Category() { }

    public Category(CategoryType value)
    {
        Value = value;
    }

    public Category(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Category cannot be null or empty", nameof(value));

        if (!Enum.TryParse<CategoryType>(value, true, out var categoryType))
            throw new ArgumentException($"Invalid category: {value}", nameof(value));

        Value = categoryType;
    }

    public override string ToString() => Value.ToString();
    public override bool Equals(object obj) => obj is Category c && Value == c.Value;
    public override int GetHashCode() => Value.GetHashCode();
}