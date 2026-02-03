using DDDSample1.Domain.Shared;

namespace Domain.Model.Shared
{
    public class Description : IValueObject
    {
        public string Value { get; private set; }

        public Description(string value)
        {
            Value = value?.Trim();
        }

        public override string ToString() => Value ?? string.Empty;

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            var other = (Description)obj;
            return Value == other.Value;
        }

        public override int GetHashCode() => Value?.GetHashCode() ?? 0;

        public static implicit operator string(Description description) => description?.Value;
    }
}