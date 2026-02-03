using DDDSample1.Domain.Shared;

namespace Domain.Model.Vessel
{
    public class ImoNumber : IValueObject
    {
        public string Value { get; private set; }

        public ImoNumber(string input)
        {
            if (string.IsNullOrWhiteSpace(input))
                throw new ArgumentException("IMO number cannot be null or empty", nameof(input));

            var cleaned = input.Trim().Replace(" ", "");

            if (cleaned.StartsWith("IMO", StringComparison.OrdinalIgnoreCase))
                cleaned = cleaned.Substring(3);

            if (cleaned.Length != 7 || !cleaned.All(char.IsDigit))
                throw new ArgumentException("IMO number must be exactly 7 digits", nameof(input));

            int sum = 0;
            for (int i = 0; i < 6; i++)
            {
                int digit = cleaned[i] - '0';
                sum += digit * (7 - i);
            }

            int expectedCheckDigit = sum % 10;
            int actualCheckDigit = cleaned[6] - '0';

            if (expectedCheckDigit != actualCheckDigit)
                throw new ArgumentException($"Invalid check digit. Expected {expectedCheckDigit}, got {actualCheckDigit}", nameof(input));

            Value = "IMO" + cleaned;
        }

        public override string ToString() => Value;

        public override bool Equals(object obj)
        {
            if (obj == null || obj.GetType() != GetType())
                return false;

            var other = (ImoNumber)obj;
            return Value == other.Value;
        }

        public override int GetHashCode() => Value.GetHashCode();

        public static implicit operator string(ImoNumber imoNumber) => imoNumber?.Value;
    }
}