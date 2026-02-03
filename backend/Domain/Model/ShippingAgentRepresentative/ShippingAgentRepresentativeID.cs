using DDDSample1.Domain.Shared;

namespace Domain.Model.ShippingAgentRepresentative;

public class ShippingAgentRepresentativeID : EntityId
{
    public long Id { get; private set; }

    public ShippingAgentRepresentativeID(object value) : base(value)
    {
    }

    public ShippingAgentRepresentativeID(object value, long id) : base(value)
    {
        Id = id;
    }
    protected override object createFromString(string text)
    {
        if (long.TryParse(text, out long result))
        {
            return result;
        }
        throw new ArgumentException("Invalid ID format", nameof(text));
    }
    
    public override string AsString()
    {
        return Id.ToString();
    }
}