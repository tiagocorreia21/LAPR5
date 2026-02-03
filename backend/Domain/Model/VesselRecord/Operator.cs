using DDDSample1.Domain.Shared;

namespace Domain.Model.Vessel
{
    public class Operator : IValueObject
    {
        public string Value { get; private set; }

        public Operator(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                throw new ArgumentException("Operator cannot be null or empty", nameof(value));
            }

            Value = value.Trim();
        }

        public override string ToString() => Value;

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            var other = (Operator)obj;
            return Value == other.Value;
        }

        public override int GetHashCode() => Value.GetHashCode();

        public static implicit operator string(Operator @operator) => @operator?.Value;
    }
}