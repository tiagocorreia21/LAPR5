using System.Text.Json.Serialization;
using DDDSample1.Domain.Shared;

namespace Domain.Model.StaffMember;

public class MecanographicNumber : EntityId
{
    [JsonPropertyName("value")] public string Value { get; private set; }

    [JsonConstructor]
    public MecanographicNumber(string value) : base(value)
    {
        if (string.IsNullOrEmpty(value))
            throw new ArgumentException("License number cannot be empty.");
        this.Value = value;
    }

    public MecanographicNumber() : base(Guid.NewGuid().ToString())
    {
        this.Value = Guid.NewGuid().ToString();
    }

    protected override object createFromString(string text)
    {
        return text;
    }

    public override string AsString()
    {
        return Value;
    }
}