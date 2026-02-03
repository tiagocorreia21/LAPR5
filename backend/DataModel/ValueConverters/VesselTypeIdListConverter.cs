using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Domain.Model.Vessel;

namespace DataModel.ValueConverters;

/// <summary>
/// EF Core value converter for List of VesselTypeID.
/// Converts between List<VesselTypeID> and comma-separated string.
/// </summary>
public class VesselTypeIdListConverter : ValueConverter<List<VesselTypeID>, string>
{
    public VesselTypeIdListConverter(ConverterMappingHints? mappingHints = null)
        : base(
            // Convert from List<VesselTypeID> to string
            v => v != null && v.Any() 
                ? string.Join(',', v.Select(id => id.AsString())) 
                : string.Empty,
            // Convert from string to List<VesselTypeID>
            v => !string.IsNullOrWhiteSpace(v)
                ? v.Split(',', StringSplitOptions.RemoveEmptyEntries)
                    .Select(id => new VesselTypeID(id.Trim()))
                    .ToList()
                : new List<VesselTypeID>(),
            mappingHints)
    {
    }
}

