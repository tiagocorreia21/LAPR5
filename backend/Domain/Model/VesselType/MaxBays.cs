using DDDSample1.Domain.Shared;

namespace Domain.Model.Vessel
{
    public class MaxBays : IValueObject
    {
        public int Value { get; private set; }

        public MaxBays(int value)
        {
            if (value <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(value), "Maximum bays must be positive");
            }

            Value = value;
        }

        public override string ToString() => Value.ToString();

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            var other = (MaxBays)obj;
            return Value == other.Value;
        }

        public override int GetHashCode() => Value.GetHashCode();

        public static implicit operator int(MaxBays maxBays) => maxBays.Value;
    }
}