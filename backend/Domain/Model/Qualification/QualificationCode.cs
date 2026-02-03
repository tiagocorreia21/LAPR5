using TodoApi.Models.Shared;

namespace TodoApi.Models.Qualification
{
    public class QualificationCode
    {
        public string Code { get; }

        private QualificationCode() { Code = string.Empty; }

        public QualificationCode(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new ArgumentException("Qualification code cannot be empty or null.");
            Code = code;
        }

        public override bool Equals(object? obj)
        {
            if (obj == null || GetType() != obj.GetType())
                return false;

            var other = (QualificationCode)obj;
            return Code.Equals(other.Code);
        }

        public override int GetHashCode()
        {
            return Code.GetHashCode();
        }

        public override string ToString()
        {
            return Code;
        }
    }
}