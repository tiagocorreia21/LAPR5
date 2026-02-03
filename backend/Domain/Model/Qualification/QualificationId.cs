using System;
using System.Text.Json.Serialization;
using DDDSample1.Domain.Shared;

namespace TodoApi.Models.Qualification
{
    public class QualificationId : EntityId
    {
        [JsonPropertyName("value")]
        public new Guid Value { get; private set; }

        [JsonConstructor]
        public QualificationId(Guid value) : base(value.ToString())
        {
            this.Value = value;
        }

        public QualificationId(string value) : base(value)
        {
            if (string.IsNullOrEmpty(value))
            {
                throw new ArgumentException("ID cannot be null or empty", nameof(value));
            }

            this.Value = new Guid(value);
        }

        public QualificationId() : this(Guid.NewGuid()) { }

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