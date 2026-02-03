using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselType
{
    public class MaxTiers : IValueObject
    {
        public int Value { get; private set; }

        public MaxTiers(int value)
        {
            if (value <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(value), "Maximum tiers must be positive");
            }

            Value = value;
        }

        public override string ToString() => Value.ToString();

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            var other = (MaxTiers)obj;
            return Value == other.Value;
        }

        public override int GetHashCode() => Value.GetHashCode();

        public static implicit operator int(MaxTiers maxTiers) => maxTiers.Value;
    }
}