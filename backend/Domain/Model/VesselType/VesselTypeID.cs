using System.Text.Json.Serialization;
using DDDSample1.Domain.Shared;

namespace Domain.Model.Vessel
{
    public class VesselTypeID : EntityId
    {
        [JsonPropertyName("value")]
        public new Guid Value { get; private set; }

        // Parameterless constructor for EF Core
        protected VesselTypeID() : base(Guid.Empty.ToString())
        {
            this.Value = Guid.Empty;
        }

        [JsonConstructor]
        public VesselTypeID(Guid value) : base(value.ToString())
        {
            this.Value = value;
        }
        
        public VesselTypeID(string value) : base(value)
        {
            if (string.IsNullOrEmpty(value))
            {
                throw new ArgumentException("ID cannot be null or empty", nameof(value));
            }

            this.Value = new Guid(value);
        }

        protected override object createFromString(string text)
        {
            return new Guid(text);
        }

        public override string AsString()
        {
            return Value.ToString();
        }
    }
}