using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using DDDSample1.Domain.Shared;

namespace DataModel.ValueConverters;

/// <summary>
/// EF Core value converter for EntityId types.
/// Converts between EntityId and its underlying value (string).
/// </summary>
/// <typeparam name="TTypedIdValue">The EntityId type</typeparam>
public class EntityIdValueConverter<TTypedIdValue> : ValueConverter<TTypedIdValue, string>
    where TTypedIdValue : EntityId
{
    public EntityIdValueConverter(ConverterMappingHints? mappingHints = null)
        : base(id => id.AsString(), value => Create(value), mappingHints)
    {
    }

    private static TTypedIdValue Create(string id) =>
        Activator.CreateInstance(typeof(TTypedIdValue), id) as TTypedIdValue
        ?? throw new InvalidOperationException($"Unable to create instance of {typeof(TTypedIdValue).Name}");
}

