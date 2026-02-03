using System.Text.Json.Serialization;
using DDDSample1.Domain.Shared;

namespace Domain.Model.StaffMember;

public class StaffId : EntityId
{
    [JsonPropertyName("value")] 
    public Guid IdValue { get; private set; }

    [JsonConstructor]
    public StaffId(Guid value) : base(value)
    {
        this.IdValue = value;
    }

    public StaffId(string value) : base(value)
    {
        this.IdValue = Guid.Parse(value);
    }

    public StaffId() : base(Guid.NewGuid())
    {
        this.IdValue = Guid.NewGuid();
    }

    protected override object createFromString(string text)
    {
        return Guid.Parse(text);
    }

    public override string AsString()
    {
        return IdValue.ToString();
    }

    public static implicit operator Guid(StaffId staffId)
    {
        return staffId.IdValue;
    }

    public static implicit operator StaffId(Guid guid)
    {
        return new StaffId(guid);
    }
}
