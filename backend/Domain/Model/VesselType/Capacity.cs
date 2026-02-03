using DDDSample1.Domain.Shared;
using Domain.Model.Vessel;


namespace Domain.Model.Vessel
{


    public class Capacity : IValueObject
    {
        public int Value { get; private set; }
        public Category Category { get; private set; }

        protected Capacity()
        {
        }

        public Capacity(int value, Category category)
        {
            if (value < 0)
                throw new ArgumentOutOfRangeException(nameof(value), "Capacity must be non-negative");

            Value = value;
            Category = category ?? throw new ArgumentNullException(nameof(category));
        }

        public override string ToString() => $"{Value} TEU ({Category})";

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            var other = (Capacity)obj;
            return Value == other.Value && Category.Equals(other.Category);
        }

        public override int GetHashCode() => HashCode.Combine(Value, Category);
    }
}